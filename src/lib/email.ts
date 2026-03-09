/**
 * email.ts — Envío de emails transaccionales con Resend.
 *
 * Variables de entorno requeridas:
 *   RESEND_API_KEY, EMAIL_FROM, EMAIL_NOTIFY
 */

import { Resend } from 'resend';
import { RESEND_API_KEY, EMAIL_FROM, EMAIL_NOTIFY } from '$env/static/private';
import type { Lead } from '$lib/crm';

function getResend() {
	return new Resend(RESEND_API_KEY);
}

/**
 * Notifica al admin cuando llega un nuevo lead.
 */
export async function sendLeadNotification(lead: Lead): Promise<void> {
	const resend = getResend();

	await resend.emails.send({
		from: EMAIL_FROM,
		to: EMAIL_NOTIFY,
		subject: `🔔 Nuevo lead: ${lead.name}`,
		html: `
			<div style="font-family:sans-serif;max-width:600px;margin:0 auto">
				<h2 style="color:#1d4ed8">Nuevo lead recibido</h2>
				<table style="width:100%;border-collapse:collapse">
					<tr><td style="padding:8px;font-weight:bold;color:#374151">Nombre</td><td style="padding:8px">${lead.name}</td></tr>
					<tr style="background:#f9fafb"><td style="padding:8px;font-weight:bold;color:#374151">Email</td><td style="padding:8px"><a href="mailto:${lead.email}">${lead.email}</a></td></tr>
					${lead.phone ? `<tr><td style="padding:8px;font-weight:bold;color:#374151">Teléfono</td><td style="padding:8px">${lead.phone}</td></tr>` : ''}
					${lead.message ? `<tr style="background:#f9fafb"><td style="padding:8px;font-weight:bold;color:#374151">Mensaje</td><td style="padding:8px">${lead.message}</td></tr>` : ''}
					<tr><td style="padding:8px;font-weight:bold;color:#374151">Fuente</td><td style="padding:8px">${lead.source}</td></tr>
					<tr style="background:#f9fafb"><td style="padding:8px;font-weight:bold;color:#374151">Fecha</td><td style="padding:8px">${new Date(lead.created_at).toLocaleString('es-ES')}</td></tr>
				</table>
				<p style="margin-top:24px">
					<a href="${process.env.PUBLIC_SITE_URL}/admin/leads/${lead.id}"
					   style="background:#2563eb;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:bold">
						Ver en el panel
					</a>
				</p>
			</div>
		`
	});
}

/**
 * Confirmación automática al lead (agradecimiento).
 */
export async function sendLeadConfirmation(lead: Lead): Promise<void> {
	const resend = getResend();

	await resend.emails.send({
		from: EMAIL_FROM,
		to: lead.email,
		subject: 'Hemos recibido tu solicitud',
		html: `
			<div style="font-family:sans-serif;max-width:600px;margin:0 auto">
				<h2 style="color:#1d4ed8">¡Gracias, ${lead.name}!</h2>
				<p>Hemos recibido tu solicitud y nos pondremos en contacto contigo en las próximas 24 horas.</p>
				${lead.message ? `<blockquote style="border-left:3px solid #e5e7eb;padding-left:16px;color:#6b7280;font-style:italic">${lead.message}</blockquote>` : ''}
				<p style="color:#6b7280;font-size:14px">Si tienes alguna urgencia, también puedes responder directamente a este email.</p>
			</div>
		`
	});
}
