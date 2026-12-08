// AI-assisted JavaScript by Manus (OpenAI),  shared Back to Top and WhatsApp contact-form behavior.
document.addEventListener('DOMContentLoaded', () => {
  const backToTop = document.querySelector('.back-top');
  if (backToTop) {
    backToTop.addEventListener('click', event => {
      event.preventDefault();
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', event => {
      event.preventDefault();
      const formData = new FormData(contactForm);
      const recipient = '256751459554'; // International format without + or spaces.
      const message = [
        'HostelHub Nkozi website enquiry',
        `Name: ${formData.get('name')}`,
        `Email: ${formData.get('email')}`,
        `Phone: ${formData.get('phone') || 'Not provided'}`,
        `Subject: ${formData.get('subject')}`,
        `Message: ${formData.get('message')}`
      ].join('\n');
      const whatsappUrl = `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`;
      const status = document.getElementById('contactStatus');
      status.textContent = 'WhatsApp is opening with your enquiry. Review it there and tap Send to deliver it.';
      const whatsappWindow = window.open(whatsappUrl, '_blank');
      if (whatsappWindow) whatsappWindow.opener = null;
      if (!whatsappWindow) {
        const fallback = document.createElement('a');
        fallback.href = whatsappUrl;
        fallback.className = 'button';
        fallback.textContent = 'Open WhatsApp';
        status.append(document.createTextNode(' If it did not open, use this link: '), fallback);
      }
    });
  }
});
