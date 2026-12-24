// Only log fixed action and page labels. Do not log request data or visitor identifiers.
const origins = new Set(['https://vitaliemaintenance.ie', 'https://www.vitaliemaintenance.ie']);
const pages = new Set([
  'project-pink-kitchen', 'project-walk-in-shower', 'project-shed-out-the-back', 'project-dublin-2-apartment', 'project-shopfront-painting',
  'index', 'about', 'areas-we-cover', 'bathroom-renovation-dublin',
  'bennetstown-dunboyne', 'construction-site-painting-dublin', 'contact', 'flooring-dublin',
  'home-renovations-dublin', 'house-extensions-dublin', 'kitchen-renovation-dublin',
  'ourwork', 'painting-decorating-dublin', 'privacy', 'renovation-advice-dublin',
  'renovations-dublin-15', 'renovations-dunboyne-ashbourne', 'renovations-lucan-leixlip-maynooth',
  'shed-conversions-dublin', 'thankyou', 'tiling-dublin']);
export default async function handle(request) {
  const h = request.headers;
  if (request.method !== 'POST' || !origins.has(h.get('origin'))) return new Response(null, {status:403});
  if (h.get('dnt') === '1' || h.get('sec-gpc') === '1') return new Response(null,{status:204});
  const action = h.get('x-vml-action');
  const page = h.get('x-vml-page');
  if (!pages.has(page) || !['call','whatsapp','quote'].includes(action) || (action === 'quote' && page !== 'contact')) {
    return new Response(null, {status:400});
  }
  console.info('vml-contact', action, page);
  return new Response(null,{status:204});
}
