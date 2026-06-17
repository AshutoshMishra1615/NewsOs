import { prisma } from "@/lib/db";
import { createEdition } from "@/app/actions/editions";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function EditionsPage() {
  const editions = await prisma.edition.findMany({
    orderBy: { date: 'desc' }
  });

  return (
    <div className="flex flex-col gap-6 pt-[calc(theme(spacing.toolbar-height)+theme(spacing.canvas-margin))] md:pl-[calc(theme(spacing.sidebar-width)+theme(spacing.canvas-margin))] pr-canvas-margin pb-[calc(32px+theme(spacing.canvas-margin))]">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold font-serif tracking-tight text-primary">Editions</h2>
          <p className="text-muted-foreground mt-1 font-sans">
            Manage your daily print and digital editions.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-serif">All Editions</CardTitle>
            <CardDescription>
              Create and organize regional editions.
            </CardDescription>
          </div>
          <form action={createEdition} className="flex gap-2">
            <input type="text" name="name" placeholder="Edition Name" className="text-sm p-2 border border-outline-variant rounded bg-surface" required />
            <input type="date" name="date" className="text-sm p-2 border border-outline-variant rounded bg-surface" required />
            <Button type="submit">Create New</Button>
          </form>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Edition Name</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {editions.map((edition) => (
                <TableRow key={edition.id}>
                  <TableCell className="font-medium">
                    <Link href={`/editions/${edition.id}`} className="hover:underline text-primary">
                      {edition.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {new Date(edition.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {edition.status === 'DRAFT' && <Badge variant="secondary">Draft</Badge>}
                    {edition.status === 'LOCKED' && <Badge variant="outline" className="border-amber-500 text-amber-700">Locked</Badge>}
                    {edition.status === 'PUBLISHED' && <Badge variant="default" className="bg-purple-100 text-purple-800 hover:bg-purple-200">Published</Badge>}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Link href={`/editions/${edition.id}`}>
                        <Button variant="outline" size="sm">Layout Studio</Button>
                      </Link>
                      <Link href={`/editions/${edition.id}/read`} target="_blank">
                        <Button variant="secondary" size="sm">Digital Preview</Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {editions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    No editions found. Create one to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
