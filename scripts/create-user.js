const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Basic env parser since we don't know if dotenv is available globally
const envPath = path.join(process.cwd(), '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
    const [key, ...value] = line.split('=');
    if (key && value) env[key.trim()] = value.join('=').trim();
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase URL or Service Key in .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function createAdmin() {
    console.log('Attempting to create admin user...');
    const { data, error } = await supabase.auth.admin.createUser({
        email: 'sergioaraujo709@gmail.com',
        password: 'j1junior',
        email_confirm: true
    });

    if (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }

    console.log('Successfully created user:', data.user.id);
    console.log('Email:', data.user.email);
}

createAdmin();
