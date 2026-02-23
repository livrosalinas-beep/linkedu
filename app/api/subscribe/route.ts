import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendConfirmationEmail } from '@/lib/resend'

export async function POST(request: Request) {
  try {
    const { name, email } = await request.json()

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Email invalido' }, { status: 400 })
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Check if already subscribed
    const { data: existing } = await supabase
      .from('subscribers')
      .select('id, confirmed')
      .eq('email', email)
      .maybeSingle()

    if (existing?.confirmed) {
      return NextResponse.json(
        { error: 'Este email ja esta inscrito e confirmado.' },
        { status: 409 }
      )
    }

    // Generate confirmation token
    const confirm_token = crypto.randomUUID()

    if (existing) {
      // Re-send confirmation for unconfirmed subscriber
      await supabase
        .from('subscribers')
        .update({ name: name || null, confirm_token })
        .eq('id', existing.id)
    } else {
      const { error } = await supabase
        .from('subscribers')
        .insert({ name: name || null, email, confirm_token, confirmed: false })

      if (error) {
        return NextResponse.json({ error: 'Erro ao salvar inscricao' }, { status: 500 })
      }
    }

    // Send confirmation email (if Resend is configured)
    if (process.env.RESEND_API_KEY) {
      try {
        await sendConfirmationEmail(email, name || null, confirm_token)
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError)
        // Don't fail the request — subscriber is saved, email is best-effort
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Inscricao realizada! Verifique seu email para confirmar.',
    })
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
