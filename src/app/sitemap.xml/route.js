const SITEMAP_URL = 'https://cms.theglamstreet.in/api/sitemap.xml';

export async function GET() {
  try {
    const response = await fetch(SITEMAP_URL, { next: { revalidate: 3600 } });
    const xml = await response.text();

    return new Response(xml, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });
  } catch (err) {
    console.error('Sitemap proxy error:', err);
    return new Response('Error fetching sitemap', { status: 500 });
  }
}
