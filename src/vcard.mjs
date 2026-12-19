import {contact,linkedin,github} from './front.mjs'
// Format vCard 3.0 lisible par les applications de contacts.
export const vcard=['BEGIN:VCARD','VERSION:3.0','N:Moreau;Killian;;;','FN:Killian Moreau','TITLE:Assistant coordinateur IT','EMAIL;TYPE=INTERNET:'+contact,'URL:'+linkedin,'URL:'+github,'END:VCARD',''].join('\r\n')

