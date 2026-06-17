'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { searchArticles, bulkTransition } from '@/app/actions/articles';

// Simple debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export function ArticleTable({ initialArticles }: { initialArticles: any[] }) {
  const [articles, setArticles] = useState(initialArticles);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    async function doSearch() {
      if (debouncedSearch) {
        const results = await searchArticles(debouncedSearch);
        setArticles(results);
      } else {
        setArticles(initialArticles);
      }
    }
    doSearch();
  }, [debouncedSearch, initialArticles]);

  const toggleAll = () => {
    if (selectedIds.size === articles.length && articles.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(articles.map(a => a.id)));
    }
  };

  const toggleOne = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleBulkAction = async (action: "SUBMIT" | "APPROVE") => {
    if (selectedIds.size === 0) return;
    setIsProcessing(true);
    try {
      await bulkTransition(Array.from(selectedIds), action);
      // Refresh articles
      const results = await searchArticles(debouncedSearch);
      setArticles(results);
      setSelectedIds(new Set());
    } catch (e: any) {
      alert("Error: " + e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const truncateHeadline = (text: string) => {
    if (!text) return '';
    // Use Intl.Segmenter for Hindi graphemes to avoid breaking conjuncts
    const segmenter = new Intl.Segmenter('hi', { granularity: 'grapheme' });
    const segments = Array.from(segmenter.segment(text));
    if (segments.length <= 40) return text;
    return segments.slice(0, 40).map(s => s.segment).join('') + '...';
  };

  // Determine bulk action visibility based on selection
  const canSubmit = Array.from(selectedIds).every(id => {
    const a = articles.find(x => x.id === id);
    return a?.status === 'DRAFT';
  }) && selectedIds.size > 0;

  const canApprove = Array.from(selectedIds).every(id => {
    const a = articles.find(x => x.id === id);
    return a?.status === 'REVIEW';
  }) && selectedIds.size > 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="font-serif">All Articles</CardTitle>
          <CardDescription>
            Browse and edit recent stories.
          </CardDescription>
        </div>
        <div className="flex items-center gap-4">
          <Input 
            placeholder="Search articles..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-[250px]"
          />
          {canSubmit && (
            <Button variant="secondary" size="sm" onClick={() => handleBulkAction('SUBMIT')} disabled={isProcessing}>
              Submit Selected
            </Button>
          )}
          {canApprove && (
            <Button variant="default" size="sm" onClick={() => handleBulkAction('APPROVE')} disabled={isProcessing}>
              Approve Selected
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <input 
                  type="checkbox" 
                  checked={selectedIds.size === articles.length && articles.length > 0} 
                  onChange={toggleAll}
                  className="rounded border-outline-variant"
                />
              </TableHead>
              <TableHead>Headline</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {articles.map((article) => (
              <TableRow key={article.id}>
                <TableCell>
                  <input 
                    type="checkbox" 
                    checked={selectedIds.has(article.id)} 
                    onChange={() => toggleOne(article.id)}
                    className="rounded border-outline-variant"
                  />
                </TableCell>
                <TableCell className="font-medium max-w-[200px] sm:max-w-[300px]">
                  <Link href={`/articles/${article.id}`} className="hover:underline block" title={article.title}>
                    {truncateHeadline(article.title)}
                  </Link>
                </TableCell>
                <TableCell>{article.author?.name || 'Unknown'}</TableCell>
                <TableCell>{article.category?.name || 'Uncategorized'}</TableCell>
                <TableCell>
                  {article.status === 'REVIEW' && <Badge variant="outline" className="border-amber-500 text-amber-700">Review</Badge>}
                  {article.status === 'APPROVED' && <Badge variant="default" className="bg-teal-100 text-teal-800 hover:bg-teal-200">Approved</Badge>}
                  {article.status === 'DRAFT' && <Badge variant="secondary">Draft</Badge>}
                  {article.status === 'PUBLISHED' && <Badge variant="default" className="bg-purple-100 text-purple-800 hover:bg-purple-200">Published</Badge>}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(article.createdAt).toLocaleDateString()}
                </TableCell>
              </TableRow>
            ))}
            {articles.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No articles found. Create one to get started.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
