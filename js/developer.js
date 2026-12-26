const STORAGE_KEY='alpha_marketplace_local_submissions_v1';
const form=document.getElementById('submissionForm');
const list=document.getElementById('submissionList');
const count=document.getElementById('submissionCount');

function getSubmissions(){
  try{
    const data=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');
    return Array.isArray(data)?data:[];
  }catch(error){return [];}
}

function renderSubmissions(){
  const items=getSubmissions();
  count.textContent=items.length+' saved submissions';
  list.replaceChildren();

  if(!items.length){
    const empty=document.createElement('p');
    empty.className='no-submissions';
    empty.textContent='No local submissions yet.';
    list.appendChild(empty);
    return;
  }

  items.forEach(item=>{
    const card=document.createElement('article');
    card.className='submission-item';

    const tag=document.createElement('small');
    tag.textContent='LOCAL DEMO · '+item.category.toUpperCase();

    const title=document.createElement('h3');
    title.textContent=item.product;

    const owner=document.createElement('p');
    owner.textContent='Developer: '+item.developer;

    const description=document.createElement('p');
    description.textContent=item.description;

    const status=document.createElement('p');
    status.textContent='Status: Saved on this device only — not submitted to ALPHA.';

    const remove=document.createElement('button');
    remove.className='delete-submission';
    remove.textContent='DELETE LOCAL RECORD';
    remove.type='button';
    remove.addEventListener('click',()=>{
      const updated=getSubmissions().filter(x=>x.id!==item.id);
      localStorage.setItem(STORAGE_KEY,JSON.stringify(updated));
      renderSubmissions();
    });

    card.append(tag,title,owner,description,status);
    if(item.link){
      const link=document.createElement('p');
      link.textContent='Product link: '+item.link;
      card.appendChild(link);
    }
    card.appendChild(remove);
    list.appendChild(card);
  });
}

form.addEventListener('submit',event=>{
  event.preventDefault();

  if(!form.reportValidity()) return;

  const item={
    id:Date.now().toString(),
    developer:document.getElementById('developerName').value.trim(),
    product:document.getElementById('productName').value.trim(),
    category:document.getElementById('category').value,
    description:document.getElementById('description').value.trim(),
    link:document.getElementById('productLink').value.trim(),
    status:'pending',
    savedAt:new Date().toISOString()
  };

  const items=getSubmissions();
  items.unshift(item);

  try{
    localStorage.setItem(STORAGE_KEY,JSON.stringify(items));
    form.reset();
    renderSubmissions();
    alert('Saved locally on this device. Nothing was sent to a server.');
  }catch(error){
    alert('Could not save. Browser storage may be full or unavailable.');
  }
});

renderSubmissions();
