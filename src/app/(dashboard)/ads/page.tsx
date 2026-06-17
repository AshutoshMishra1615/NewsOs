import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { createAd, bookAd } from "@/app/actions/ads";

export default async function AdsPage() {
  const ads = await prisma.advertisement.findMany({
    orderBy: { id: 'desc' }
  });

  const editions = await prisma.edition.findMany({
    where: { status: { in: ['DRAFT', 'LOCKED'] } },
    orderBy: { date: 'desc' },
    take: 10
  });

  const bookings = await prisma.adBooking.findMany({
    include: { advertisement: true, edition: true, advertiser: true },
    orderBy: { createdAt: 'desc' }
  });

  // Ensure an advertiser exists for the mock booking
  let defaultAdvertiser = await prisma.advertiser.findFirst();
  if (!defaultAdvertiser) {
    const user = await prisma.user.findFirst();
    if (user) {
      defaultAdvertiser = await prisma.advertiser.create({
        data: {
          name: "Default Client Co.",
          email: "client@example.com",
          userId: user.id
        }
      });
    }
  }

  // Wrapper server action for form
  async function handleBookAd(formData: FormData) {
    'use server';
    const advertiserId = formData.get('advertiserId') as string;
    const editionId = formData.get('editionId') as string;
    const advertisementId = formData.get('advertisementId') as string;
    const slotSize = formData.get('slotSize') as any;
    if (advertiserId && editionId && advertisementId) {
      await bookAd(advertiserId, editionId, advertisementId, slotSize);
    }
  }

  return (
    <div className="flex flex-col gap-6 pt-[calc(theme(spacing.toolbar-height)+theme(spacing.canvas-margin))] md:pl-[calc(theme(spacing.sidebar-width)+theme(spacing.canvas-margin))] pr-canvas-margin pb-[calc(32px+theme(spacing.canvas-margin))]">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold font-serif tracking-tight text-primary">Advertisements</h2>
          <p className="text-muted-foreground mt-1 font-sans">
            Manage your newspaper ad inventory and bookings.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-1 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Create New Ad Slot</CardTitle>
              <CardDescription>Add a new advertisement creative</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={createAd} className="flex flex-col gap-4">
                <input type="text" name="title" placeholder="Ad Title (e.g. Rolex Half-Page)" className="text-sm p-2 border border-outline-variant rounded bg-surface" required />
                <input type="text" name="clientName" placeholder="Client Name" className="text-sm p-2 border border-outline-variant rounded bg-surface" required />
                <select name="size" className="text-sm p-2 border border-outline-variant rounded bg-surface" required>
                  <option value="FULL">Full Page</option>
                  <option value="HALF">Half Page</option>
                  <option value="QUARTER">Quarter Page</option>
                  <option value="CUSTOM">Custom Size</option>
                </select>
                <button type="submit" className="w-full py-2 bg-secondary text-on-secondary rounded font-bold hover:bg-secondary/90 transition-colors">
                  Save Advertisement
                </button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Book Ad for Edition</CardTitle>
              <CardDescription>Schedule an ad in an upcoming edition</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleBookAd} className="flex flex-col gap-4">
                <input type="hidden" name="advertiserId" value={defaultAdvertiser?.id || ''} />
                <select name="advertisementId" className="text-sm p-2 border border-outline-variant rounded bg-surface" required>
                  <option value="">Select Ad Creative...</option>
                  {ads.map(ad => (
                    <option key={ad.id} value={ad.id}>{ad.title} ({ad.clientName})</option>
                  ))}
                </select>
                <select name="editionId" className="text-sm p-2 border border-outline-variant rounded bg-surface" required>
                  <option value="">Select Target Edition...</option>
                  {editions.map(ed => (
                    <option key={ed.id} value={ed.id}>{ed.name} ({new Date(ed.date).toLocaleDateString()})</option>
                  ))}
                </select>
                <select name="slotSize" className="text-sm p-2 border border-outline-variant rounded bg-surface" required>
                  <option value="FULL_PAGE">Full Page</option>
                  <option value="HALF_PAGE">Half Page</option>
                  <option value="QUARTER_PAGE">Quarter Page</option>
                  <option value="STRIP">Strip</option>
                  <option value="CLASSIFIED">Classified</option>
                </select>
                <button type="submit" className="w-full py-2 bg-primary text-on-primary rounded font-bold hover:bg-primary/90 transition-colors" disabled={!defaultAdvertiser}>
                  Confirm Booking
                </button>
                {!defaultAdvertiser && <p className="text-xs text-error">No valid advertiser account exists.</p>}
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="col-span-2 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Bookings</CardTitle>
              <CardDescription>Ads scheduled across editions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Edition</TableHead>
                    <TableHead>Ad</TableHead>
                    <TableHead>Size / Rate</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-medium">
                        {booking.edition?.name}<br/>
                        <span className="text-xs text-on-surface-variant">{new Date(booking.edition?.date).toLocaleDateString()}</span>
                      </TableCell>
                      <TableCell>{booking.advertisement?.title}</TableCell>
                      <TableCell>
                        {booking.slotSize.replace('_', ' ')}<br/>
                        <span className="text-xs font-mono-technical">₹{booking.totalAmount}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="default" className="bg-teal-100 text-teal-800 hover:bg-teal-200">{booking.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {bookings.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        No bookings found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ad Creatives Inventory</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ads.map((ad) => (
                    <TableRow key={ad.id}>
                      <TableCell className="font-medium">{ad.title}</TableCell>
                      <TableCell>{ad.clientName}</TableCell>
                      <TableCell>{ad.size}</TableCell>
                      <TableCell>
                        <Badge variant="default" className="bg-primary/10 text-primary hover:bg-primary/20">{ad.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
