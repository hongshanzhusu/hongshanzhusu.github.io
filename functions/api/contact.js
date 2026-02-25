export async function onRequestPost({ request, env }) {
    try {
        const { name, company, phone, email, type, needs } = await request.json();

        // Validation
        if (!name || !phone) {
            return new Response(JSON.stringify({ error: 'Name and phone are required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        // Send email using Resend API directly with fetch
        const resendResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${env.RESEND_API_KEY ? env.RESEND_API_KEY.trim() : ''}`,
            },
            body: JSON.stringify({
                from: 'Contact Form <onboarding@resend.dev>', // Update this if you have a verified domain
                to: env.CONTACT_EMAIL || 'delivered@resend.dev',
                subject: `New Inquiry from ${name}`,
                html: `
            <h2>New Contact Inquiry</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Company:</strong> ${company || 'N/A'}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Email:</strong> ${email || 'N/A'}</p>
            <p><strong>Inquiry Type:</strong> ${type || 'General'}</p>
            <p><strong>Needs:</strong></p>
            <p>${needs || 'No details provided'}</p>
        `,
            }),
        });

        const data = await resendResponse.json();

        if (!resendResponse.ok) {
            console.error('Resend Error:', data);
            return new Response(JSON.stringify({ error: data.message || 'Failed to send email' }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        return new Response(JSON.stringify({ message: 'Email sent successfully', data }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });

    } catch (error) {
        console.error('Function Error:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}
