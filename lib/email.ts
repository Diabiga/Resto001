import { Resend } from 'resend'

/**
 * Fonction pour obtenir une instance Resend de manière lazy
 * Évite l'instanciation lors du build si la clé API n'est pas disponible
 */
function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY
  
  // Si pas de clé API, retourner null (l'email sera ignoré silencieusement)
  if (!apiKey) {
    return null
  }
  
  return new Resend(apiKey)
}

export async function sendReservationConfirmation(
  email: string,
  reservationData: {
    name: string
    date: string
    time: string
    guests: number
    phone: string
  }
) {
  try {
    const resend = getResendClient()
    
    // Si Resend n'est pas configuré, retourner un succès silencieux
    if (!resend) {
      console.warn('RESEND_API_KEY not configured, skipping email send')
      return { success: true, data: null }
    }
    
    const { data, error } = await resend.emails.send({
      from: 'Restaurant <onboarding@resend.dev>',
      to: email,
      subject: 'Confirmation de votre réservation',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #d4af37;">Confirmation de réservation</h1>
          <p>Bonjour ${reservationData.name},</p>
          <p>Votre réservation a été confirmée avec succès !</p>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2>Détails de votre réservation :</h2>
            <p><strong>Date :</strong> ${reservationData.date}</p>
            <p><strong>Heure :</strong> ${reservationData.time}</p>
            <p><strong>Nombre de personnes :</strong> ${reservationData.guests}</p>
            <p><strong>Téléphone :</strong> ${reservationData.phone}</p>
          </div>
          <p>Nous avons hâte de vous accueillir !</p>
          <p>Cordialement,<br>L'équipe du restaurant</p>
        </div>
      `,
    })

    if (error) {
      console.error('Error sending email:', error)
      return { success: false, error }
    }

    return { success: true, data }
  } catch (error) {
    console.error('Error sending email:', error)
    return { success: false, error }
  }
}



