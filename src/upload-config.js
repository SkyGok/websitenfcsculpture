// Where customers' files go. While url is empty nothing is uploaded, and the site
// asks for the file on WhatsApp. Setup: apps-script/README.md.
export const UPLOAD_URL = '' // https://script.google.com/macros/s/…/exec

// Who is responsible for the files, for the notice at /gizlilik/ (KVKK, article 10).
// The build stops if the address above is set and these are not.
export const CONTROLLER = { name: '', address: '' }
