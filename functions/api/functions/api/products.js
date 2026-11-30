export async function onRequest(context) {
  const db = context.env.DB;
  const url = new URL(context.request.url);

  // ดึงสินค้าทั้งหมด
  if (context.request.method === 'GET') {
    const { results } = await db.prepare('SELECT * FROM products ORDER BY id DESC').all();
    return Response.json(results);
  }

  // เพิ่มสินค้า
  if (context.request.method === 'POST') {
    const { name, price, quantity } = await context.request.json();
    await db.prepare('INSERT INTO products (name, price, quantity) VALUES (?, ?, ?)')
      .bind(name, price, quantity).run();
    return Response.json({ ok: true });
  }

  // ลบสินค้า
  if (context.request.method === 'DELETE') {
    const id = url.searchParams.get('id');
    await db.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
    return Response.json({ ok: true });
  }

  return new Response('Method not allowed', { status: 405 });
}
