import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    if (!token) {
        return NextResponse.redirect(`${appUrl}/?subscription=invalid`)
    }

    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: subscriber, error } = await supabase
        .from('subscribers')
        .select('id, confirmed')
        .eq('confirm_token', token)
        .maybeSingle()

    if (error || !subscriber) {
        return NextResponse.redirect(`${appUrl}/?subscription=invalid`)
    }

    if (subscriber.confirmed) {
        return NextResponse.redirect(`${appUrl}/?subscription=already-confirmed`)
    }

    const { error: updateError } = await supabase
        .from('subscribers')
        .update({ confirmed: true, confirm_token: null })
        .eq('id', subscriber.id)

    if (updateError) {
        return NextResponse.redirect(`${appUrl}/?subscription=error`)
    }

    return NextResponse.redirect(`${appUrl}/?subscription=confirmed`)
}
