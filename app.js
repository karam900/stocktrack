(() => {
'use strict';
const KEY='stocktrack-complete-v1';
const seed={
 products:[
  {id:'p1',name:'Ceramic Mug',sku:'CM-101',stock:32,min:12,price:89.9},
  {id:'p2',name:'Canvas Tote Bag',sku:'CT-205',stock:7,min:10,price:149},
  {id:'p3',name:'Notebook Set',sku:'NS-310',stock:18,min:15,price:74.5},
  {id:'p4',name:'Water Bottle',sku:'WB-410',stock:4,min:8,price:219}
 ],
 suppliers:[
  {id:'s1',name:'Istanbul Packaging Ltd.',contact:'Mert Kaya',email:'sales@example.com',phone:'+90 212 555 0101'},
  {id:'s2',name:'Anatolia Wholesale',contact:'Ayşe Demir',email:'orders@example.com',phone:'+90 216 555 0120'}
 ],orders:[],sales:[]
};
let state=load();
function clone(x){return JSON.parse(JSON.stringify(x))}
function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.products)&&Array.isArray(x.suppliers)&&Array.isArray(x.orders)&&Array.isArray(x.sales))return x;}catch(e){}return clone(seed)}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const money=n=>new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY'}).format(Number(n)||0);
const date=v=>new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short'}).format(new Date(v));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=prefix=>prefix+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6);
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2600)}
function lowProducts(){return state.products.filter(p=>p.stock<=p.min)}
function empty(msg){return `<div class="empty">${esc(msg)}</div>`}
function render(){
 const units=state.products.reduce((a,p)=>a+p.stock,0),value=state.products.reduce((a,p)=>a+p.stock*p.price,0);
 $('#statProducts').textContent=state.products.length;$('#statUnits').textContent=units;$('#statLow').textContent=lowProducts().length;$('#statValue').textContent=money(value);
 $('#orderBadge').textContent=state.orders.filter(o=>o.status==='Pending').length;
 $('#todayLabel').textContent=new Intl.DateTimeFormat('en-GB',{dateStyle:'full'}).format(new Date());
 renderDashboard();renderProducts();renderSuppliers();renderOrders();renderSales();renderSelects();
}
function renderDashboard(){
 const low=lowProducts();$('#lowStockList').innerHTML=low.length?low.map(p=>`<div class="alert-row"><div><b>${esc(p.name)}</b><span class="sub">${esc(p.sku)} · ${p.stock} available / ${p.min} minimum</span></div><span class="tag low">Reorder</span></div>`).join(''):empty('All products are above their minimum stock level.');
 $('#recentSales').innerHTML=state.sales.length?`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Product</th><th>Qty</th><th>Total</th></tr></thead><tbody>${state.sales.slice(0,5).map(s=>`<tr><td>${date(s.createdAt)}</td><td>${esc(s.productName)}</td><td>${s.qty}</td><td>${money(s.total)}</td></tr>`).join('')}</tbody></table></div>`:empty('No sales recorded yet.');
}
function renderProducts(){
 const q=($('#productSearch')?.value||'').toLowerCase(),filter=$('#stockFilter')?.value||'all';
 const list=state.products.filter(p=>(p.name.toLowerCase().includes(q)||p.sku.toLowerCase().includes(q))&&(filter==='all'||(filter==='low'?p.stock<=p.min:p.stock>p.min)));
 $('#productsTable').innerHTML=list.length?list.map(p=>`<tr><td class="product-name">${esc(p.name)}</td><td>${esc(p.sku)}</td><td>${p.stock}</td><td>${p.min}</td><td>${money(p.price)}</td><td><span class="tag ${p.stock<=p.min?'low':'good'}">${p.stock<=p.min?'Low stock':'In stock'}</span></td><td><div class="action-set"><button class="mini-btn" data-edit-product="${p.id}">Edit</button><button class="mini-btn delete" data-delete-product="${p.id}">Delete</button></div></td></tr>`).join(''): `<tr><td colspan="7">${empty('No matching products.')}</td></tr>`;
}
function renderSuppliers(){
 $('#suppliersTable').innerHTML=state.suppliers.length?state.suppliers.map(s=>`<tr><td class="product-name">${esc(s.name)}</td><td>${esc(s.contact||'—')}</td><td>${esc(s.email||'—')}</td><td>${esc(s.phone||'—')}</td><td><div class="action-set"><button class="mini-btn" data-edit-supplier="${s.id}">Edit</button><button class="mini-btn delete" data-delete-supplier="${s.id}">Delete</button></div></td></tr>`).join(''):`<tr><td colspan="5">${empty('No suppliers added.')}</td></tr>`;
}
function renderOrders(){
 const f=$('#orderFilter')?.value||'all',list=state.orders.filter(o=>f==='all'||o.status===f);
 $('#ordersTable').innerHTML=list.length?list.map(o=>`<tr><td class="product-name">${esc(o.id)}</td><td>${esc(state.suppliers.find(s=>s.id===o.supplierId)?.name||o.supplierName||'Deleted supplier')}</td><td>${date(o.createdAt)}</td><td>${o.items.length}</td><td>${money(o.total)}</td><td><span class="tag ${o.status.toLowerCase()}">${o.status}</span></td><td><div class="action-set">${o.status==='Pending'?`<button class="mini-btn" data-receive-order="${o.id}">Receive</button><button class="mini-btn delete" data-cancel-order="${o.id}">Cancel</button>`:'—'}</div></td></tr>`).join(''):`<tr><td colspan="7">${empty('No purchase orders found.')}</td></tr>`;
}
function renderSales(){
 const q=($('#salesSearch')?.value||'').toLowerCase(),list=state.sales.filter(s=>s.productName.toLowerCase().includes(q)||s.sku.toLowerCase().includes(q));
 $('#salesTable').innerHTML=list.length?list.map(s=>`<tr><td>${esc(s.id)}</td><td>${date(s.createdAt)}</td><td class="product-name">${esc(s.productName)}</td><td>${esc(s.sku)}</td><td>${s.qty}</td><td>${money(s.price)}</td><td>${money(s.total)}</td></tr>`).join(''):`<tr><td colspan="7">${empty('No sales match your search.')}</td></tr>`;
}
function renderSelects(){
 $('#quickSaleProduct').innerHTML=state.products.length?state.products.map(p=>`<option value="${p.id}">${esc(p.name)} (${p.stock} available)</option>`).join(''):'<option value="">No products</option>';
 $('#oProduct').innerHTML=state.products.length?state.products.map(p=>`<option value="${p.id}">${esc(p.name)} · ${esc(p.sku)}</option>`).join(''):'<option value="">No products</option>';
 $('#oSupplier').innerHTML=state.suppliers.length?state.suppliers.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join(''):'<option value="">Add a supplier first</option>';
 syncSalePrice();syncOrderPrice();
}
function syncSalePrice(){const p=state.products.find(x=>x.id===$('#quickSaleProduct').value);if(p)$('#quickSalePrice').value=p.price}
function syncOrderPrice(){const p=state.products.find(x=>x.id===$('#oProduct').value);if(p)$('#oPrice').value=p.price}
function switchTab(name){$$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));$$('.view').forEach(v=>v.classList.toggle('active',v.id===name))}
$$('.tab').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.go)));
$$('[data-close]').forEach(b=>b.addEventListener('click',()=>$('#'+b.dataset.close).close()));
$('#quickSaleProduct').addEventListener('change',syncSalePrice);$('#oProduct').addEventListener('change',syncOrderPrice);
$('#quickSaleForm').addEventListener('submit',e=>{e.preventDefault();const p=state.products.find(x=>x.id===$('#quickSaleProduct').value),qty=Number($('#quickSaleQty').value),price=Number($('#quickSalePrice').value);if(!p||!Number.isInteger(qty)||qty<1||qty>p.stock){$('#quickSaleMessage').textContent='Sale rejected: check product and available stock.';return}if(!Number.isFinite(price)||price<0){$('#quickSaleMessage').textContent='Enter a valid unit price.';return}p.stock-=qty;state.sales.unshift({id:id('SAL'),productId:p.id,productName:p.name,sku:p.sku,qty,price,total:qty*price,createdAt:new Date().toISOString()});save();$('#quickSaleMessage').textContent=`Sale saved: ${qty} × ${p.name}.`;$('#quickSaleQty').value=1;render();toast('Sale recorded successfully')});
$('#addProductBtn').onclick=()=>openProduct();function openProduct(p){$('#productForm').reset();$('#editProductId').value=p?.id||'';$('#productDialogTitle').textContent=p?'Edit product':'Add product';if(p){$('#pName').value=p.name;$('#pSku').value=p.sku;$('#pStock').value=p.stock;$('#pMin').value=p.min;$('#pPrice').value=p.price}$('#productDialog').showModal()}
$('#productForm').addEventListener('submit',e=>{e.preventDefault();const edit=$('#editProductId').value,sku=$('#pSku').value.trim().toUpperCase(),name=$('#pName').value.trim(),stock=Number($('#pStock').value),min=Number($('#pMin').value),price=Number($('#pPrice').value);if(state.products.some(p=>p.sku.toLowerCase()===sku.toLowerCase()&&p.id!==edit)){toast('SKU already exists. Use a unique SKU.');return}if(!name||!sku||![stock,min,price].every(Number.isFinite)||stock<0||min<0||price<0||!Number.isInteger(stock)||!Number.isInteger(min)){toast('Check the product fields.');return}if(edit){Object.assign(state.products.find(p=>p.id===edit),{name,sku,stock,min,price})}else state.products.push({id:id('PRD'),name,sku,stock,min,price});save();$('#productDialog').close();render();toast(edit?'Product updated':'Product added')});
$('#productsTable').addEventListener('click',e=>{const edit=e.target.dataset.editProduct,del=e.target.dataset.deleteProduct;if(edit){const p=state.products.find(x=>x.id===edit);if(p)openProduct(p)}if(del){const p=state.products.find(x=>x.id===del);if(!p)return;if(state.orders.some(o=>o.status==='Pending'&&o.items.some(i=>i.productId===del))){toast('Cannot delete: product is in a pending order.');return}if(confirm(`Delete ${p.name}? Sales history will be retained.`)){state.products=state.products.filter(x=>x.id!==del);save();render();toast('Product deleted')}}});
$('#productSearch').addEventListener('input',renderProducts);$('#stockFilter').addEventListener('change',renderProducts);
$('#addSupplierBtn').onclick=()=>openSupplier();function openSupplier(s){$('#supplierForm').reset();$('#editSupplierId').value=s?.id||'';$('#supplierDialogTitle').textContent=s?'Edit supplier':'Add supplier';if(s){$('#sName').value=s.name;$('#sContact').value=s.contact;$('#sEmail').value=s.email;$('#sPhone').value=s.phone}$('#supplierDialog').showModal()}
$('#supplierForm').addEventListener('submit',e=>{e.preventDefault();const edit=$('#editSupplierId').value,obj={name:$('#sName').value.trim(),contact:$('#sContact').value.trim(),email:$('#sEmail').value.trim(),phone:$('#sPhone').value.trim()};if(!obj.name){toast('Supplier name is required.');return}if(edit)Object.assign(state.suppliers.find(s=>s.id===edit),obj);else state.suppliers.push({id:id('SUP'),...obj});save();$('#supplierDialog').close();render();toast(edit?'Supplier updated':'Supplier added')});
$('#suppliersTable').addEventListener('click',e=>{const edit=e.target.dataset.editSupplier,del=e.target.dataset.deleteSupplier;if(edit){const s=state.suppliers.find(x=>x.id===edit);if(s)openSupplier(s)}if(del){if(state.orders.some(o=>o.supplierId===del&&o.status==='Pending')){toast('Cannot delete supplier with pending orders.');return}if(confirm('Delete this supplier? Existing orders remain in history.')){state.suppliers=state.suppliers.filter(s=>s.id!==del);save();render();toast('Supplier deleted')}}});
$('#newOrderBtn').onclick=()=>{if(!state.suppliers.length||!state.products.length){toast('Add at least one supplier and product first.');return}$('#orderForm').reset();renderSelects();syncOrderPrice();$('#orderDialog').showModal()};
$('#orderForm').addEventListener('submit',e=>{e.preventDefault();const supplier=state.suppliers.find(s=>s.id===$('#oSupplier').value),p=state.products.find(x=>x.id===$('#oProduct').value),qty=Number($('#oQty').value),price=Number($('#oPrice').value);if(!supplier||!p||!Number.isInteger(qty)||qty<1||!Number.isFinite(price)||price<0){toast('Check order details.');return}const order={id:id('PO'),supplierId:supplier.id,supplierName:supplier.name,createdAt:new Date().toISOString(),status:'Pending',items:[{productId:p.id,productName:p.name,sku:p.sku,qty,price}],total:qty*price};state.orders.unshift(order);save();$('#orderDialog').close();render();switchTab('orders');toast('Purchase order created')});
$('#ordersTable').addEventListener('click',e=>{const receive=e.target.dataset.receiveOrder,cancel=e.target.dataset.cancelOrder;if(receive){const o=state.orders.find(x=>x.id===receive);if(o&&o.status==='Pending'){o.items.forEach(i=>{const p=state.products.find(x=>x.id===i.productId);if(p)p.stock+=i.qty});o.status='Received';o.receivedAt=new Date().toISOString();save();render();toast('Order received; stock quantities updated')}}if(cancel){const o=state.orders.find(x=>x.id===cancel);if(o&&o.status==='Pending'&&confirm('Cancel this purchase order?')){o.status='Cancelled';save();render();toast('Order cancelled')}}});
$('#orderFilter').addEventListener('change',renderOrders);$('#salesSearch').addEventListener('input',renderSales);
$('#exportSalesBtn').onclick=()=>{const rows=[['Sale ID','Date','Product','SKU','Quantity','Unit price TRY','Total TRY'],...state.sales.map(s=>[s.id,s.createdAt,s.productName,s.sku,s.qty,s.price,s.total])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='stocktrack-sales.csv';a.click();URL.revokeObjectURL(a.href)};
$('#resetBtn').onclick=()=>{if(confirm('Restore sample data? Current browser demo data will be replaced.')){state=clone(seed);save();render();toast('Demo data restored')}};
render();
})();