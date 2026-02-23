import { NextResponse } from 'next/server'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { createClient } from '@supabase/supabase-js'
import { sendNewLinkEmail } from '@/lib/resend'

export async function POST(request: Request) {
    // Verify admin is authenticated
    const supabaseAuth = await createServerClient()
    const { data: { user } } = await supabaseAuth.auth.getUser()

    if (!user) {
        return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    try {
        const { linkId } = await request.json()

        if (!linkId) {
            return NextResponse.json({ error: 'linkId e obrigatorio' }, { status: 400 })
        }

        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        // Fetch the link to notify about
        const { data: link, error: linkError } = await supabase
            .from('links')
            .select('*')
            .eq('id', linkId)
            .single()

        if (linkError || !link) {
            return NextResponse.json({ error: 'Link nao encontrado' }, { status: 404 })
        }

        // Fetch all confirmed subscribers
        const { data: subscribers, error: subError } = await supabase
            .from('subscribers')
            .select('email')
            .eq('confirmed', true)

        if (subError) {
            return NextResponse.json({ error: 'Erro ao buscar inscritos' }, { status: 500 })
        }

        if (!subscribers || subscribers.length === 0) {
            return NextResponse.json({ message: 'Nenhum inscrito confirmado', count: 0 })
        }

        const emails = subscribers.map((s: { email: string }) => s.email)
        await sendNewLinkEmail(emails, link)

        return NextResponse.json({
            success: true,
            message: `Email enviado para ${emails.length} inscrito(s)`,
            count: emails.length,
        })
    } catch (error) {
        console.error('Notify subscribers error:', error)
        return NextResponse.json({ error: 'Erro ao enviar notificacoes' }, { status: 500 })
    }
}
