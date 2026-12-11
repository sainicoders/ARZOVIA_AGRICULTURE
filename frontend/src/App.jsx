import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, Navigate, useParams } from 'react-router-dom';
import { Search, ArrowRight, ShieldCheck, Package, Truck, MessageCircle, LogOut, Plus, Trash2, LayoutDashboard, Store, ClipboardList, RefreshCw } from 'lucide-react';
import api from './api';
import brandConfig from './config/brand';
import AboutPage from './components/about/AboutPage';
import SiteHeader from './components/layout/SiteHeader';
import SiteFooter from './components/layout/SiteFooter';
import { CustomerAuthProvider, useCustomerAuth } from './auth/CustomerAuthContext';
import { CustomerAccountPage, CustomerAuthPage, CustomerEnquiryGate, ForgotPasswordPage, ResetPasswordPage } from './pages/CustomerAuthPages';
import { CategoriesPage, CategoryProductsPage, ContactPage } from './pages/PublicPages';
import LoginPage from './pages/LoginChoicePage';
import AdminRoute from './routes/AdminRoute';
import { LanguageProvider, useLanguage } from './i18n';
import { generateQuotationPdf, downloadQuotationPdf, printQuotationPdf, shareQuotationWhatsApp, shareQuotationEmail } from './utils/quotationPdf';
import { attachActiveProductCounts } from './utils/categoryCatalogue';

const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n || 0));
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const imageUrl = p => p?.imageUrl?.startsWith('http') ? p.imageUrl : `${API_ORIGIN}${p?.imageUrl || ''}`;
const blankSupplier = { businessName:'', businessType:'Distributor', contactName:'', phone:'', whatsapp:'', email:'', address:'', city:'', district:'', state:'', pinCode:'', notes:'', active:true };
const blankProduct = { name:'', slug:'', sku:'', category:'', supplier:'', minPrice:0, maxPrice:0, moq:1, unit:'Piece', shortDescription:'', description:'', material:'', size:'', active:true, featured:false };

function ProductCard({p}){const{t}=useLanguage();return <article className="product"><Link to={`/products/${p._id}`}><img loading="lazy" decoding="async" alt={p.name} src={imageUrl(p)} onError={e=>e.currentTarget.src='https://placehold.co/800x600?text=Arzovia+Agriculture'}/><div className="productBody"><small>{p.category?.name||'Agriculture'}</small><h3>{p.name}</h3><p>{p.shortDescription}</p><strong>{p.minPrice||p.maxPrice?`${money(p.minPrice)} – ${money(p.maxPrice)}`:'Request price'} <small>/ {p.unit}</small></strong><div className="moq">MOQ: {p.moq} {p.unit}</div>{p.supplier?.businessName&&<div className="moq">Supplier: {p.supplier.businessName}</div>}</div></Link><Link className="textLink" to={`/enquiry?product=${p._id}`}>{t('Send enquiry')} <ArrowRight size={15}/></Link></article>}

function ProductThumbnail({product}) {
 const src=product?.imageUrl?imageUrl(product):'';
 const[failed,setFailed]=useState(false);
 useEffect(()=>setFailed(false),[src]);
 return <span className="adminProductThumbnail">{src&&!failed?<img src={src} alt="" onError={()=>setFailed(true)}/>:<Package size={22} aria-hidden="true"/>}</span>;
}

async function loadFeaturedCategories() {
  try {
    const response = await api.get('/categories/featured');
    if (!Array.isArray(response.data)) throw new Error('Featured category API returned an invalid response.');
    return response.data;
  } catch (requestError) {
    if (requestError.response?.status !== 404) throw requestError;

    const [categoryResponse, productResponse] = await Promise.all([
      api.get('/categories'),
      api.get('/products')
    ]);
    if (!Array.isArray(categoryResponse.data) || !Array.isArray(productResponse.data)) {
      throw new Error('Category or product API returned an invalid response.');
    }

    const categories = attachActiveProductCounts(categoryResponse.data, productResponse.data);
    const representatives = new Map();
    for (const product of productResponse.data) {
      const id = String(product.category?._id || product.category || "");
      if (id && !representatives.has(id)) representatives.set(id, product);
    }

    return categories.flatMap((category) => {
      const representativeProduct = representatives.get(String(category._id));
      if (!representativeProduct) return [];
      return [{
        _id: category._id,
        name: category.name,
        slug: category.slug,
        description: category.description || '',
        activeProductCount: category.activeProductCount,
        representativeProduct
      }];
    });
  }
}

function FeaturedProductCard({ product }) {
  const hasMinPrice = product.minPrice !== undefined && product.minPrice !== null && product.minPrice !== '';
  const hasMaxPrice = product.maxPrice !== undefined && product.maxPrice !== null && product.maxPrice !== '';
  const price = hasMinPrice && hasMaxPrice
    ? Number(product.minPrice) === Number(product.maxPrice)
      ? money(product.minPrice)
      : `${money(product.minPrice)} – ${money(product.maxPrice)}`
    : hasMinPrice
      ? money(product.minPrice)
      : hasMaxPrice
        ? money(product.maxPrice)
        : '';
  const unit = typeof product.unit === 'string' ? product.unit.trim() : '';

  return <article className="featuredProductCard">
    <Link className="featuredProductLink" to={`/products/${product._id}`}>
      {product.imageUrl && <img
        src={imageUrl(product)}
        alt={product.name}
        loading="lazy"
        decoding="async"
        onError={(event) => { event.currentTarget.hidden = true; }}
      />}
      <div className="featuredProductBody">
        <h3>{product.name}</h3>
        {product.shortDescription && <p>{product.shortDescription}</p>}
        {(price || unit) && <div className="featuredProductMeta">
          {price && <strong>{price}</strong>}
          {unit && <span>{unit}</span>}
        </div>}
      </div>
    </Link>
  </article>;
}

function Home(){
 const{t}=useLanguage();
 const[categories,setCategories]=useState([]);
 const[loading,setLoading]=useState(true);
 const[error,setError]=useState('');

 async function loadCategories(){
  setLoading(true);
  setError('');
  try{
   const result=await loadFeaturedCategories();
   setCategories(result);
  }catch(requestError){
   setCategories([]);
   setError(requestError.response?.data?.message||'Featured categories could not be loaded. Check the API connection and retry.');
  }finally{
   setLoading(false);
  }
 }

 useEffect(()=>{loadCategories()},[]);

 return <>
  <section className="hero"><div className="wrap heroGrid"><div><span className="eyebrow">ARZOVIA AGRICULTURE · B2B MARKETPLACE</span><h1>{t('Find Agriculture Products.')}<br/><em>{t('Connect with Suppliers.')}</em></h1><p>{t('Explore seeds, fertilizers, crop protection products, irrigation systems and agricultural equipment. Share your requirement and connect with suppliers directly.')}</p><div className="actions"><Link className="btn" to="/products">{t('Explore Products')} <ArrowRight/></Link><Link className="btn outline" to="/enquiry">{t('Post Bulk Requirement')}</Link></div><div className="trust"><span><ShieldCheck/> Product discovery</span><span><Package/> Bulk enquiries</span><span><Truck/> Direct supplier contact</span></div></div><div className="heroVisual"><img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1100&q=85" alt="Agricultural fields" fetchpriority="high"/><div className="visualTag"><b>Agriculture marketplace</b><small>Product discovery to enquiry</small></div></div></div></section>
  <section className="section wrap">
   <div className="sectionHead"><div><span className="eyebrow">PRODUCT CATALOGUE</span><h2>{t('Featured Categories')}</h2><p>Browse a representative product from each active category.</p></div><Link className="textLink" to="/categories">View all categories <ArrowRight/></Link></div>
   {error&&<div className="notice error featuredError" role="alert"><span>{error}</span><button className="btn outline small" type="button" onClick={loadCategories}><RefreshCw size={15}/> Retry</button></div>}
   {loading&&<div className="homeCategoryList homeCategorySkeletonGrid" aria-label="Loading featured products" aria-busy="true">{[0,1,2].map((item)=><div className="homeCategorySkeleton" key={item}><span className="skeletonLine"/><span className="skeletonImage"/><span className="skeletonLine short"/></div>)}</div>}
   {!loading&&!error&&categories.length>0&&<div className="homeCategoryList">{categories.map(category=><section className="homeCategory" key={category._id}>
    <div className="sectionHead"><div><h2>{category.name}</h2>{category.description&&<p>{category.description}</p>}</div><Link className="textLink" to={`/categories/${encodeURIComponent(category._id)}`}>View All <ArrowRight/></Link></div>
    <FeaturedProductCard product={category.representativeProduct}/>
   </section>)}</div>}
   {!loading&&!error&&categories.length===0&&<p className="notice">No active categories with available products are listed right now.</p>}
  </section>
  <section className="band"><div className="wrap bandGrid"><div><span className="eyebrow">HOW IT WORKS</span><h2>{t('One enquiry.')}<br/>{t('The right supplier connection.')}</h2></div><div className="benefits"><div><Search/><b>{t('Browse products')}</b><p>{t('Explore agriculture products without creating an account.')}</p></div><div><ClipboardList/><b>{t('Send requirement')}</b><p>{t('Submit one product or multiple products in a single enquiry.')}</p></div><div><MessageCircle/><b>{t('Supplier contact')}</b><p>{t('Our admin team routes your enquiry to the relevant supplier.')}</p></div></div></div></section>
  <section className="cta wrap"><div><span className="eyebrow">NEED MULTIPLE PRODUCTS?</span><h2>{t('Post one bulk requirement.')}</h2><p>{t('Add all products, quantities and delivery location in one form.')}</p></div><Link className="btn" to="/enquiry">{t('Post Bulk Requirement')} <ArrowRight/></Link></section>
 </>;
}
function Products(){const{t}=useLanguage();const[ps,setPs]=useState([]),[q,setQ]=useState('');useEffect(()=>{const t=setTimeout(()=>api.get('/products',{params:{q}}).then(r=>setPs(r.data)).catch(()=>setPs([])),200);return()=>clearTimeout(t)},[q]);return <main className="wrap section"><span className="eyebrow">AGRICULTURE CATALOGUE</span><h1>{t('Explore Products')}</h1><div className="search"><Search/><input placeholder={t("Search seeds, fertilizers, pesticides, equipment...")} value={q} onChange={e=>setQ(e.target.value)}/></div><div className="cards">{ps.map(p=><ProductCard key={p._id} p={p}/>)}</div>{!ps.length&&<p>No products found.</p>}</main>}
function ProductDetail(){const{id}=useParams(),[p,setP]=useState(null);useEffect(()=>{api.get('/products/'+id).then(r=>setP(r.data)).catch(()=>setP(false))},[id]);if(p===null)return <main className="wrap section">Loading product…</main>;if(!p)return <main className="wrap section">Product not found.</main>;return <main className="wrap section detail"><img src={imageUrl(p)} onError={e=>e.currentTarget.src='https://placehold.co/800x600?text=Arzovia+Agriculture'}/><div><span className="eyebrow">PRODUCT DETAILS</span><h1>{p.name}</h1><h2 className="price">{p.minPrice||p.maxPrice?`${money(p.minPrice)} – ${money(p.maxPrice)} / ${p.unit}`:'Price on enquiry'}</h2><p>{p.description||p.shortDescription}</p><p><b>MOQ:</b> {p.moq} {p.unit}</p><p><b>Category:</b> {p.category?.name||'Agriculture'}</p>{p.supplier&&<p><b>Supplier:</b> {p.supplier.businessName} ({p.supplier.businessType})</p>}<p className="hint">Price, availability, licences and delivery are to be confirmed directly with the supplier.</p><Link className="btn" to={`/enquiry?product=${p._id}`}>Enquire for this product <ArrowRight/></Link></div></main>}
function Enquiry(){
 const{t}=useLanguage(),{customer}=useCustomerAuth(),params=new URLSearchParams(location.search);
 const[ps,setPs]=useState([]),[form,setForm]=useState({buyerName:customer.name||'',email:customer.email||'',phone:customer.phone||'',company:customer.companyName||'',gstNumber:'',deliveryLocation:'',address:{addressLine1:customer.address||'',addressLine2:'',city:'',state:'',postalCode:'',country:'India'},message:''}),[items,setItems]=useState([{product:params.get('product')||'',quantity:1,notes:''}]),[done,setDone]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{setForm(current=>({...current,buyerName:customer.name||'',email:customer.email||'',phone:customer.phone||'',company:customer.companyName||'',address:{...current.address,addressLine1:customer.address||current.address.addressLine1}}))},[customer]);
 useEffect(()=>{api.get('/products').then(r=>{setPs(r.data);setItems(cur=>cur.map(it=>{const p=r.data.find(x=>x._id===it.product);return p?{...it,quantity:Math.max(Number(it.quantity)||0,p.moq||1)}:it}))}).catch(()=>{})},[]);
 const update=(k,v)=>setForm(x=>({...x,[k]:v})),updateAddress=(k,v)=>setForm(x=>({...x,address:{...x.address,[k]:v}}));
 async function submit(e){e.preventDefault();setBusy(true);setDone('');try{const r=await api.post('/enquiries',{...form,items});setDone(`Enquiry submitted successfully. Reference: ${r.data.enquiryNo}. ${r.data.accountMessage||''}`);setItems([{product:'',quantity:1,notes:''}]);}catch(e){setDone(e.response?.data?.message||'Could not submit enquiry. Please try again.')}finally{setBusy(false)}}
 return <main className="wrap section formPage"><span className="eyebrow">SINGLE OR BULK REQUIREMENT</span><h1>{t('Post Your Enquiry')}</h1><p>{t('Add one product or multiple products in the same enquiry. No customer account is required.')}</p>{done&&<div className="notice">{done}</div>}<form className="form" onSubmit={submit}><h3>{t('Contact details')}</h3><div className="formGrid">{[['buyerName',t('Full name')],['email',t('Email address')],['phone',t('Mobile number')],['company',t('Company / farm name')],['gstNumber',t('GST number (optional)')]].map(([k,l])=><label key={k}>{l}<input type={k==='email'?'email':'text'} required={['buyerName','email','phone'].includes(k)} readOnly={['buyerName','email','phone','company'].includes(k)} value={form[k]} onChange={e=>update(k,e.target.value)}/></label>)}</div><h3>{t('Delivery location')}</h3><div className="formGrid">{[['addressLine1',t('Address / village')],['addressLine2',t('Area / landmark')],['city',t('City')],['state',t('State')],['postalCode',t('PIN code')],['country',t('Country')]].map(([k,l])=><label key={k}>{l}<input required={['city','state','postalCode'].includes(k)} value={form.address[k]} onChange={e=>updateAddress(k,e.target.value)}/></label>)}</div><h3>{t('Products required')}</h3><p className="muted">{t('Add all products here. They will be saved under one enquiry reference.')}</p>{items.map((it,i)=>{const p=ps.find(x=>x._id===it.product);return <div className="itemRow" key={i}><select required value={it.product} onChange={e=>{const v=e.target.value,sp=ps.find(x=>x._id===v);setItems(a=>a.map((x,j)=>j===i?{...x,product:v,quantity:Math.max(Number(x.quantity)||0,sp?.moq||1)}:x))}}><option value="">{t('Select product')}</option>{ps.map(x=><option key={x._id} value={x._id}>{x.name} · MOQ {x.moq} {x.unit}</option>)}</select><input aria-label="Quantity" type="number" min={p?.moq||1} required value={it.quantity} onChange={e=>setItems(a=>a.map((x,j)=>j===i?{...x,quantity:Number(e.target.value)}:x))}/><span className="muted">{p?.unit||'Qty'}</span><button type="button" className="iconBtn" disabled={items.length===1} onClick={()=>setItems(a=>a.filter((_,j)=>j!==i))}><Trash2/></button><input className="itemNote" placeholder="Item specification (optional)" value={it.notes} onChange={e=>setItems(a=>a.map((x,j)=>j===i?{...x,notes:e.target.value}:x))}/></div>})}<button type="button" className="btn outline" onClick={()=>setItems(a=>[...a,{product:'',quantity:1,notes:''}])}><Plus/> Add another product</button><label>{t('Additional message')}<textarea rows="4" value={form.message} onChange={e=>update('message',e.target.value)}/></label><button className="btn" type="submit" disabled={busy}>{busy?t('Submitting…'):t('Submit Enquiry')} <ArrowRight/></button><small className="muted">{t('No online payment is collected. The supplier will contact you directly.')}</small></form></main>
}

function Admin(){const{t,language}=useLanguage();const[tab,setTab]=useState('enquiries'),[ps,setPs]=useState([]),[es,setEs]=useState([]),[cats,setCats]=useState([]),[suppliers,setSuppliers]=useState([]),[qs,setQs]=useState([]),[msg,setMsg]=useState(''),[editing,setEditing]=useState(null),[editingSupplier,setEditingSupplier]=useState(null),[file,setFile]=useState(null),[catName,setCatName]=useState('');const[prod,setProd]=useState(blankProduct),[supplier,setSupplier]=useState(blankSupplier);const[qForm,setQForm]=useState({enquiryId:'',gstPercent:0,shipping:0,discount:0,validUntil:'',terms:'Prices and delivery subject to final confirmation.'});const[qItems,setQItems]=useState([]),[quoteEditId,setQuoteEditId]=useState(null),[previewQuote,setPreviewQuote]=useState(null),[previewUrl,setPreviewUrl]=useState(''),[quoteBusy,setQuoteBusy]=useState(false);
 async function load(){try{const[p,e,c,s,q]=await Promise.all([api.get('/products',{params:{all:true}}),api.get('/enquiries'),api.get('/categories'),api.get('/suppliers'),api.get('/quotations')]);setPs(p.data);setEs(e.data);setCats(c.data);setSuppliers(s.data);setQs(q.data)}catch(e){setMsg(e.response?.data?.message||'Please login with admin account.')}}useEffect(()=>{load()},[]);
 function editProduct(p){setEditing(p._id);setProd({...blankProduct,...p,category:p.category?._id||p.category||'',supplier:p.supplier?._id||p.supplier||''});setFile(null);setTab('productForm')}
 async function saveProduct(e){e.preventDefault();try{const fd=new FormData();Object.entries(prod).forEach(([k,v])=>fd.append(k,String(v??'')));if(file)fd.append('image',file);if(editing)await api.put('/products/'+editing,fd);else await api.post('/products',fd);setMsg(editing?'Product updated':'Product added');setProd(blankProduct);setEditing(null);setFile(null);await load();setTab('products')}catch(e){setMsg(e.response?.data?.message||'Could not save product')}}
 async function deleteProduct(id){if(!confirm('Delete this product?'))return;try{await api.delete('/products/'+id);load()}catch(e){setMsg(e.response?.data?.message||'Delete failed')}}
 async function saveSupplier(e){e.preventDefault();try{if(editingSupplier)await api.put('/suppliers/'+editingSupplier,supplier);else await api.post('/suppliers',supplier);setMsg(editingSupplier?'Supplier updated':'Supplier added');setSupplier(blankSupplier);setEditingSupplier(null);await load();setTab('suppliers')}catch(e){setMsg(e.response?.data?.message||'Could not save supplier')}}
 async function deleteSupplier(s){if(!confirm('Delete supplier? If products are linked, deactivate the supplier instead.'))return;try{await api.delete('/suppliers/'+s._id);load()}catch(e){setMsg(e.response?.data?.message||'Could not delete supplier')}}
 async function status(id,s){try{await api.patch('/enquiries/'+id,{status:s});load()}catch(e){setMsg(e.response?.data?.message||'Status update failed')}}
 async function addCategory(e){e.preventDefault();try{await api.post('/categories',{name:catName});setCatName('');load();setMsg('Category added')}catch(e){setMsg(e.response?.data?.message||'Category could not be added')}}
 function forwardSupplier(enquiry, supplierId){const rows=enquiry.items.filter(i=>String(i.product?.supplier?._id||i.product?.supplier||'')===String(supplierId));const s=suppliers.find(x=>x._id===supplierId);if(!s||!rows.length)return;const address=[enquiry.address?.city,enquiry.address?.district,enquiry.address?.state,enquiry.address?.postalCode].filter(Boolean).join(', ');const text=[`Arzovia Agriculture – New Buyer Enquiry ${enquiry.enquiryNo}`,`Buyer: ${enquiry.buyerName}`,`Mobile: ${enquiry.phone}`,`Email: ${enquiry.email}`,`Location: ${address}`,`Products required:`,...rows.map(i=>`- ${i.productName}: ${i.quantity} ${i.unit}${i.notes?` (${i.notes})`:''}`),`Please contact the buyer directly with availability and quotation.`].join('\n');let number=String(s.whatsapp||s.phone).replace(/\D/g,'');if(number.length===10)number='91'+number;if(!number){setMsg('Supplier phone/WhatsApp is missing');return}window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`,'_blank','noopener,noreferrer');}
 const getQuoteForEnquiry = enquiryId => qs.find(q => String(q.enquiry?._id || q.enquiry) === String(enquiryId));
 function startNewQuote(enquiry){if(previewQuote)closeQuotePreview();setQuoteEditId(null);setQForm({enquiryId:enquiry._id,gstPercent:0,shipping:0,discount:0,validUntil:'',terms:'Prices and delivery subject to final confirmation.'});setQItems((enquiry.items||[]).map(i=>({productName:i.productName,quantity:i.quantity,unit:i.unit||'Piece',unitPrice:0})));setTab('createquote');setMsg('')}
 function startEditQuote(q){const confirmSentEdit=q.status==='Sent'?window.confirm('This quotation was already marked Sent. Create a revised version by updating this same record? The existing customer copy may differ. Continue?'):false;if(q.status==='Sent'&&!confirmSentEdit)return;if(previewQuote)closeQuotePreview();setQuoteEditId(q._id);setQForm({enquiryId:String(q.enquiry?._id||q.enquiry),gstPercent:q.gstPercent||0,shipping:q.shipping||0,discount:q.discount||0,validUntil:q.validUntil?new Date(q.validUntil).toISOString().slice(0,10):'',terms:q.terms||''});setQItems((q.items||[]).map(i=>({...i})));setTab('createquote');setMsg('Editing existing quotation '+q.quotationNo)}
 async function createQuote(e){
  e.preventDefault();
  if(quoteBusy)return;
  setQuoteBusy(true);
  const isEditing=Boolean(quoteEditId);
  const payload={enquiryId:qForm.enquiryId,items:qItems,gstPercent:Number(qForm.gstPercent),shipping:Number(qForm.shipping),discount:Number(qForm.discount),validUntil:qForm.validUntil||undefined,terms:qForm.terms,...(isEditing?{confirmSentEdit:true}:{})};
  try{
   let response;
   try{response=isEditing?await api.put(`/quotations/${quoteEditId}`,payload):await api.post('/quotations',payload)}
   catch(err){
    const data=err.response?.data;
    if(data?.quotationId){
     try{const existing=await api.get(`/quotations/${data.quotationId}`);startEditQuote(existing.data);setMsg(data.message||'A quotation already exists for this enquiry.')}
     catch(lookupError){setMsg(lookupError.response?.data?.message||data.message||'A quotation already exists for this enquiry. Refresh and open it from the enquiry.')}
    }else setMsg(data?.message||'Could not save quotation. Check the form and try again.');
    return;
   }
   const saved=response.data;
   setQuoteEditId(null);
   setTab('quotations');
   await load();
   setMsg(isEditing?'Quotation updated successfully':'Quotation created successfully');
   if(previewUrl)URL.revokeObjectURL(previewUrl);
   setPreviewQuote(saved);
   setPreviewUrl('');
   try{const pdf=await generateQuotationPdf(saved,language);setPreviewUrl(pdf.blobUrl)}
   catch(pdfError){setPreviewQuote(null);setPreviewUrl('');setMsg(`Quotation saved successfully, but PDF preview failed: ${pdfError.message||'Unable to generate preview'}`)}
  }finally{setQuoteBusy(false)}
 }
 async function openQuotePreview(q){try{if(previewUrl)URL.revokeObjectURL(previewUrl);setPreviewQuote(q);setPreviewUrl('');const generated=await generateQuotationPdf(q,language);setPreviewUrl(generated.blobUrl);setMsg('')}catch(err){setMsg('PDF preview failed: '+err.message)}}
 function closeQuotePreview(){if(previewUrl)URL.revokeObjectURL(previewUrl);setPreviewUrl('');setPreviewQuote(null)}
 async function shareQuote(q){try{const result=await shareQuotationWhatsApp(q,language);setMsg(result.message||'WhatsApp sharing flow opened. Confirm attachment before sending.')}catch(err){setMsg(err.message||'Could not prepare quotation PDF for WhatsApp')}}
 async function emailQuote(q){try{const result=await shareQuotationEmail(q,api,language);setMsg(result.message||'Quotation email sent successfully.');await load()}catch(err){setMsg(err.response?.data?.message||'Quotation email failed')}}
 async function markQuoteSent(q){if(!confirm('Confirm that you have actually shared this quotation PDF with the customer?'))return;try{await api.patch(`/quotations/${q._id}/status`,{status:'Sent'});setMsg('Quotation status updated to Sent.');await load()}catch(err){setMsg(err.response?.data?.message||'Could not update quotation status')}}
 const assignedSuppliers=e=>[...new Set(e.items.map(i=>String(i.product?.supplier?._id||i.product?.supplier||'')).filter(Boolean))];
 return <main className="wrap section"><div className="adminHead"><div><span className="eyebrow">{brandConfig.name} · CONTROL CENTRE</span><h1>{t('Admin Dashboard')}</h1></div><button className="btn outline" onClick={async()=>{try{await api.post('/auth/logout')}catch(e){setMsg(e.response?.data?.message||'Logout failed');return}localStorage.removeItem('token');localStorage.removeItem('user');location.href='/login'}}><LogOut/> {t('Logout')}</button></div><div className="stats"><div><small>Products</small><b>{ps.length}</b></div><div><small>Suppliers</small><b>{suppliers.length}</b></div><div><small>Enquiries</small><b>{es.length}</b></div><div><small>Quotations</small><b>{qs.length}</b></div></div><div className="tabs">{['enquiries','products','productForm','suppliers','supplierForm','categories','quotations'].map(tabKey=><button key={tabKey} className={tab===tabKey?'active':''} onClick={()=>{setTab(tabKey);if(tabKey==='productForm'){setEditing(null);setProd(blankProduct)}if(tabKey==='supplierForm'){setEditingSupplier(null);setSupplier(blankSupplier)}}}>{({enquiries:t('Enquiries'),products:t('Products'),productForm:t('Add Product'),suppliers:t('Suppliers'),supplierForm:t('Add Supplier'),categories:t('Categories'),quotations:t('Quotations')})[tabKey]||tabKey.toUpperCase()}</button>)}</div>{msg&&<div className="notice">{msg}</div>}
 {tab==='enquiries'&&<>{!es.length&&<p>No enquiries received yet.</p>}{es.map(e=><div className="adminRow stack" key={e._id}><b>{e.enquiryNo} · {e.buyerName} <small>({e.enquiryType==='bulk'||e.items?.length>1?'BULK':'SINGLE'})</small></b><span>{e.email} · {e.phone} · {e.company||'Individual buyer'}</span><span>Delivery: {[e.address?.city,e.address?.state,e.address?.postalCode].filter(Boolean).join(', ')}</span><div className="enquiryItems">{e.items?.map((i,j)=><div key={j}><b>{i.productName}</b> — {i.quantity} {i.unit} <small>Supplier: {i.product?.supplier?.businessName||'Not assigned – edit product and link a supplier'}</small></div>)}</div><select value={e.status} onChange={x=>status(e._id,x.target.value)}>{['New','Contacted','Quotation Sent','Negotiation','Approved','Rejected','Closed'].map(s=><option key={s}>{s}</option>)}</select><div className="actions">{assignedSuppliers(e).map(id=>{const s=suppliers.find(x=>x._id===id);return s?<button key={id} className="btn small" onClick={()=>forwardSupplier(e,id)}>Forward to {s.businessName} via WhatsApp</button>:null})}{getQuoteForEnquiry(e._id)?<><button className="btn small" onClick={()=>openQuotePreview(getQuoteForEnquiry(e._id))}>View Quotation</button><button className="btn outline small" onClick={()=>startEditQuote(getQuoteForEnquiry(e._id))}>Edit Quotation</button></>:<button className="btn outline small" onClick={()=>startNewQuote(e)}>Create quotation</button>}</div><small className="muted">Created: {new Date(e.createdAt).toLocaleString()}</small></div>)}</>}
 {tab==='products'&&<><div className="actions"><button className="btn" onClick={()=>{setEditing(null);setProd(blankProduct);setTab('productForm')}}><Plus/> Add Product</button></div>{ps.map(p=><div className="adminRow adminProductRow" key={p._id}><div className="adminProductIdentity"><ProductThumbnail product={p}/><b>{p.name}</b></div><span className="adminProductMeta">{p.category?.name||'No category'} · {p.supplier?.businessName||'No supplier'}</span><span className="adminProductPrice">{money(p.minPrice)}–{money(p.maxPrice)} / {p.unit} · MOQ {p.moq}</span><div className="adminProductActions"><button className="btn small" onClick={()=>editProduct(p)}>Edit</button><button className="iconBtn" aria-label={`Delete ${p.name}`} onClick={()=>deleteProduct(p._id)}><Trash2/></button></div></div>)}</>}
 {tab==='productForm'&&<form className="form" onSubmit={saveProduct}><h3>{editing?'Edit product':'Add agriculture product'}</h3><div className="formGrid">{[['name','Product name'],['slug','URL slug'],['sku','SKU'],['minPrice','Minimum price'],['maxPrice','Maximum price'],['moq','Minimum order quantity'],['unit','Unit'],['material','Material / composition'],['size','Pack size / size']].map(([k,l])=><label key={k}>{l}<input required={['name','slug','minPrice','maxPrice','moq','unit'].includes(k)} type={['minPrice','maxPrice','moq'].includes(k)?'number':'text'} min={['minPrice','maxPrice','moq'].includes(k)?0:undefined} value={prod[k]??''} onChange={e=>setProd({...prod,[k]:['minPrice','maxPrice','moq'].includes(k)?Number(e.target.value):e.target.value})}/></label>)}<label>Category<select value={prod.category} onChange={e=>setProd({...prod,category:e.target.value})}><option value="">Select category</option>{cats.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></label><label>Supplier<select required value={prod.supplier} onChange={e=>setProd({...prod,supplier:e.target.value})}><option value="">Select supplier</option>{suppliers.filter(s=>s.active).map(s=><option key={s._id} value={s._id}>{s.businessName} · {s.businessType}</option>)}</select></label></div><label>Short description<input value={prod.shortDescription} onChange={e=>setProd({...prod,shortDescription:e.target.value})}/></label><label>Description<textarea rows="3" value={prod.description} onChange={e=>setProd({...prod,description:e.target.value})}/></label><label>Product image (JPG, PNG, WEBP; max 5MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)}/></label><div className="formGrid"><label><input type="checkbox" checked={!!prod.active} onChange={e=>setProd({...prod,active:e.target.checked})}/> Active</label><label><input type="checkbox" checked={!!prod.featured} onChange={e=>setProd({...prod,featured:e.target.checked})}/> Featured</label></div><div className="actions"><button className="btn">Save Product</button><button type="button" className="btn outline" onClick={()=>{setEditing(null);setProd(blankProduct);setFile(null)}}>Clear</button></div></form>}
 {tab==='suppliers'&&<><div className="actions"><button className="btn" onClick={()=>{setEditingSupplier(null);setSupplier(blankSupplier);setTab('supplierForm')}}><Plus/> Add Supplier</button></div>{suppliers.map(s=><div className="adminRow" key={s._id}><b>{s.businessName}</b><span>{s.businessType} · {s.contactName}</span><span>{s.phone} · {s.city}, {s.state}</span><span>{s.active?'Active':'Inactive'}</span><button className="btn small" onClick={()=>{setEditingSupplier(s._id);setSupplier({...blankSupplier,...s});setTab('supplierForm')}}>Edit</button><button className="btn outline small" onClick={()=>deleteSupplier(s)}>Delete</button></div>)}</>}
 {tab==='supplierForm'&&<form className="form" onSubmit={saveSupplier}><h3>{editingSupplier?'Edit supplier':'Add supplier / company'}</h3><div className="formGrid">{[['businessName','Business name'],['contactName','Contact person'],['phone',t('Mobile number')],['whatsapp','WhatsApp number (with country code)'],['email','Email'],['city',t('City')],['district','District'],['state',t('State')],['pinCode','PIN code'],['address','Business address']].map(([k,l])=><label key={k}>{l}<input required={['businessName','phone'].includes(k)} value={supplier[k]||''} onChange={e=>setSupplier({...supplier,[k]:e.target.value})}/></label>)}<label>Business type<select value={supplier.businessType} onChange={e=>setSupplier({...supplier,businessType:e.target.value})}>{['Manufacturer','Company','Distributor','Dealer','Wholesaler','Retailer','Other'].map(x=><option key={x}>{x}</option>)}</select></label></div><label>Internal notes<textarea value={supplier.notes||''} onChange={e=>setSupplier({...supplier,notes:e.target.value})}/></label><label><input type="checkbox" checked={!!supplier.active} onChange={e=>setSupplier({...supplier,active:e.target.checked})}/> Active supplier</label><div className="actions"><button className="btn">Save Supplier</button><button type="button" className="btn outline" onClick={()=>{setSupplier(blankSupplier);setEditingSupplier(null)}}>Clear</button></div></form>}
 {tab==='categories'&&<><form className="form" onSubmit={addCategory}><h3>Add product category</h3><label>Category name<input required value={catName} onChange={e=>setCatName(e.target.value)}/></label><button className="btn">Add Category</button></form>{cats.map(c=><div className="adminRow" key={c._id}><b>{c.name}</b><span>{c.slug}</span></div>)}</>}
 {tab==='quotations'&&<>{qs.length===0&&<p>No quotations created yet.</p>}{qs.map(q=><div className="adminRow stack" key={q._id}><b>{q.quotationNo} · {q.buyerName} · {q.status}</b><span>Enquiry: {q.enquiry?.enquiryNo||'—'} · {(q.items||[]).length} product(s)</span><span>{q.email} · {q.phone}</span><span>Grand Total: {money(q.grandTotal)} · Valid until: {q.validUntil?new Date(q.validUntil).toLocaleDateString():'—'}</span><div className="actions"><button className="btn small" onClick={()=>openQuotePreview(q)}>View PDF</button><button className="btn outline small" onClick={()=>downloadQuotationPdf(q,language)}>Download PDF</button><button className="btn outline small" onClick={()=>printQuotationPdf(q,language)}>Print</button>{q.status==='Draft'||q.status==='Ready to Share'?<button className="btn outline small" onClick={()=>startEditQuote(q)}>Edit Draft</button>:null}<button className="btn small" onClick={()=>shareQuote(q)}>Share PDF / WhatsApp</button><button className="btn outline small" onClick={()=>emailQuote(q)}>Email PDF</button>{q.status!=='Sent'&&<button className="btn outline small" onClick={()=>markQuoteSent(q)}>Confirm Sent</button>}</div></div>)}</>}
 {tab==='createquote'&&<form className="form" onSubmit={createQuote}><h3>{quoteEditId?'Edit quotation':'Create quotation'}</h3><label>Enquiry<select required disabled={!!quoteEditId} value={qForm.enquiryId} onChange={e=>{const en=es.find(x=>x._id===e.target.value);setQForm({...qForm,enquiryId:e.target.value});setQItems((en?.items||[]).map(i=>({productName:i.productName,quantity:i.quantity,unit:i.unit||'Piece',unitPrice:0})))}}><option value="">Select enquiry</option>{es.map(e=><option key={e._id} value={e._id}>{e.enquiryNo} · {e.buyerName}</option>)}</select></label>{qItems.map((it,i)=><div className="formGrid" key={i}><label>Product<input value={it.productName} readOnly/></label><label>Quantity<input value={it.quantity} readOnly/></label><label>Unit price<input type="number" min="0" step="0.01" value={it.unitPrice} onChange={e=>setQItems(a=>a.map((x,j)=>j===i?{...x,unitPrice:Number(e.target.value)}:x))}/></label></div>)}<div className="formGrid">{[['gstPercent','GST %'],['shipping','Shipping'],['discount','Discount']].map(([k,l])=><label key={k}>{l}<input type="number" min="0" value={qForm[k]} onChange={e=>setQForm({...qForm,[k]:Number(e.target.value)})}/></label>)}<label>Valid until<input type="date" value={qForm.validUntil} onChange={e=>setQForm({...qForm,validUntil:e.target.value})}/></label></div><label>Terms<textarea value={qForm.terms} onChange={e=>setQForm({...qForm,terms:e.target.value})}/></label><div className="actions"><button className="btn" disabled={quoteBusy}>{quoteBusy?'Saving…':quoteEditId?'Update Quotation':'Save Quotation'}</button><button type="button" className="btn outline" onClick={()=>{setQuoteEditId(null);setTab('enquiries')}}>Cancel</button></div></form>}
 {previewQuote&&<div className="pdfPreviewOverlay" role="dialog" aria-modal="true" aria-label="Quotation PDF preview"><div className="pdfPreviewPanel"><div className="pdfPreviewHeader"><div><b>{previewQuote.quotationNo}</b><small>{previewQuote.buyerName} · {money(previewQuote.grandTotal)}</small></div><div className="actions"><button className="btn small" onClick={()=>downloadQuotationPdf(previewQuote,language)}>Download PDF</button><button className="btn outline small" onClick={()=>printQuotationPdf(previewQuote,language)}>Print</button><button className="btn outline small" onClick={()=>startEditQuote(previewQuote)}>Edit</button><button className="btn outline small" onClick={closeQuotePreview}>Close</button></div></div>{previewUrl?<iframe title={`Quotation ${previewQuote.quotationNo} PDF`} src={previewUrl}/>:<p>Preparing PDF preview…</p>}</div></div>}</main>}

function AppShell(){const whatsappNumber=brandConfig.phone.replace(/\D/g,'');return <><SiteHeader/><Routes><Route path="/" element={<Home/>}/><Route path="/products" element={<Products/>}/><Route path="/products/:id" element={<ProductDetail/>}/><Route path="/categories" element={<CategoriesPage/>}/><Route path="/categories/:id" element={<CategoryProductsPage/>}/><Route path="/suppliers/*" element={<Navigate to="/products" replace/>}/><Route path="/about" element={<AboutPage/>}/><Route path="/contact" element={<ContactPage/>}/><Route path="/enquiry" element={<CustomerEnquiryGate><Enquiry/></CustomerEnquiryGate>}/><Route path="/customer/login" element={<LoginPage/>}/><Route path="/customer/register" element={<CustomerAuthPage register/>}/><Route path="/customer/forgot-password" element={<ForgotPasswordPage/>}/><Route path="/customer/reset-password" element={<ResetPasswordPage/>}/><Route path="/account" element={<CustomerAccountPage/>}/><Route path="/login" element={<LoginPage/>}/><Route path="/admin/login" element={<LoginPage/>}/><Route path="/admin" element={<AdminRoute><Admin/></AdminRoute>}/></Routes><SiteFooter/><a className="whatsapp" href={`https://wa.me/${whatsappNumber}?text=Hello%20Arzovia%20Agriculture%2C%20I%20have%20an%20agriculture%20product%20requirement`} target="_blank" rel="noreferrer"><MessageCircle/> WhatsApp</a></>}

export default function App(){return <CustomerAuthProvider><LanguageProvider><AppShell/></LanguageProvider></CustomerAuthProvider>}
