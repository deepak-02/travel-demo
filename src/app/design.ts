export const designPath = '/travel-web-design';
export const designTitle = 'Custom Travel Websites for Tour Operators & Resorts | Deepak';
export const designDescription =
  'Explore Roamwild, a travel website demo by Deepak. Discuss a custom site for your tours, camps or resort with itineraries, stay options and WhatsApp enquiries.';
const phone = '+91 90740 85330';
const email = 'deepakck02@gmail.com';
const message = encodeURIComponent(
  'Hi Deepak, I saw the Roamwild demo and would like to discuss a custom website for my travel business.',
);
export const whatsapp = {
  label: 'WhatsApp',
  value: phone,
  href: 'https://wa.me/' + phone.replace(/\D/g, '') + '?text=' + message,
};
export const mail = {
  label: 'Email',
  value: email,
  href: 'mailto:' + email + '?subject=Custom%20travel%20website%20enquiry&body=' + message,
};
export const call = {
  label: 'Call Deepak',
  value: phone,
  href: 'tel:' + phone.replaceAll(' ', ''),
};
export const portfolio =
  'https://www.deepak-ck.in/?utm_source=roamwild&utm_medium=referral&utm_campaign=travel_web_design';
