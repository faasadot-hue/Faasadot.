FD.waLink = message => 'https://wa.me/' + FD.site.whatsapp + '?text=' + encodeURIComponent(message || FD.site.whatsappText);

/* Any link with data-wa opens WhatsApp. Put a message in data-wa="..." to change the text. */
FD.all('[data-wa]').forEach(link => { link.href = FD.waLink(link.dataset.wa); });
