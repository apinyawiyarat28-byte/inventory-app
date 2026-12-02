export async function onRequest(context) {
  const db = context.env.DB;
  await db.prepare(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT, email TEXT)`).run();
  if (context.request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }
  const { action, username, password, email } = await context.request.json();
  if (action === 'register') {
    try {
      await db.prepare('INSERT INTO users (username, password, email) VALUES (?, ?, ?)').bind(username, password, email || '').run();
      return Response.json({ ok: true });
    } catch (e) {
      return Response.json({ ok: false, error: 'ชื่อนี้มีแล้ว' });
    }
  }
  if (action === 'login') {
    const user = await db.prepare('SELECT * FROM users WHERE username = ? AND password = ?').bind(username, password).first();
    if (user) {
      return Response.json({ ok: true, username: user.username });
    } else {
      return Response.json({ ok: false, error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }
  }
  return Response.json({ ok: false });
}
