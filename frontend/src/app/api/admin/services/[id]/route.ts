import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';

interface RouteParams { params: Promise<{ id: string }> }

// PATCH /api/admin/services/[id]
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();
    const allowed = ['name', 'code', 'description', 'is_active'];
    const payload: Record<string, unknown> = {};
    for (const k of allowed) if (body[k] !== undefined) payload[k] = body[k];
    if (payload.code) payload.code = (payload.code as string).toUpperCase();

    const { data, error } = await supabaseAdmin.from('services').update(payload).eq('id', id).select().single();
    if (error) throw error;
    return NextResponse.json({ success: true, data, message: 'Layanan berhasil diperbarui' });
  } catch (err) {
    console.error('Update service error:', err);
    return NextResponse.json({ success: false, message: 'Gagal memperbarui layanan' }, { status: 500 });
  }
}

// DELETE /api/admin/services/[id]
export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { error } = await supabaseAdmin.from('services').delete().eq('id', id);
    if (error) {
      if (error.code === '23503') {
        return NextResponse.json(
          {
            success: false,
            message: 'Layanan tidak dapat dihapus karena masih digunakan pada data tiket. Anda dapat menonaktifkannya melalui menu Edit.',
          },
          { status: 409 }
        );
      }
      throw error;
    }
    return NextResponse.json({ success: true, message: 'Layanan berhasil dihapus' });
  } catch (err) {
    console.error('Delete service error:', err);
    return NextResponse.json({ success: false, message: 'Gagal menghapus layanan' }, { status: 500 });
  }
}
