const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
const menuLinks = [...menu.querySelectorAll('a')];
const header = document.querySelector('.header');
const sections = [...document.querySelectorAll('main section[id]')];

function setMenuOpen(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

menuBtn.addEventListener('click', () => setMenuOpen(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (menu.classList.contains('open') && !menuBtn.contains(event.target)) {
    setMenuOpen(false);
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenuOpen(false);
    menuBtn.focus();
  }
});

header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenuOpen(false);
});
matchMedia('(max-width: 960px)').addEventListener('change', () => setMenuOpen(false));

function updateActiveLink() {
  const threshold = header.offsetHeight + 32;
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let current = sections[0];
  for (const section of sections) {
    if (atBottom || section.getBoundingClientRect().top <= threshold) current = section;
  }

  for (const link of menuLinks) {
    const active = link.hash === '#' + current.id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

window.addEventListener('scroll', updateActiveLink, { passive: true });
window.addEventListener('resize', updateActiveLink);
updateActiveLink();

const revealObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  }
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

// Prévia do Mercadinho da 44
function setupPreview() {
  const modal = document.getElementById('mercadinhoPreview');
  const previewImage = document.getElementById('mercadinhoPreviewImage');
  const previewTitle = document.getElementById('mercadinhoPreviewTitle');
  const previewText = document.getElementById('mercadinhoPreviewText');
  const previewStep = document.getElementById('mercadinhoPreviewStep');
  const prevBtn = document.getElementById('mercadinhoPrev');
  const nextBtn = document.getElementById('mercadinhoNext');

  const slides = [
    {
      image: 'assets/mercadinho-home.png',
      alt: 'Tela inicial do Mercadinho da 44',
      title: 'Catálogo e experiência de compra',
      text: 'Tela pública responsiva com funcionamento, busca, categorias e catálogo de produtos.'
    },
    {
      image: 'assets/mercadinho-carrinho.png',
      alt: 'Carrinho do Mercadinho da 44',
      title: 'Carrinho e fluxo de pedido',
      text: 'O cliente adiciona produtos, acompanha o total e segue para o fluxo de finalização do pedido.'
    },
    {
      image: 'assets/mercadinho-admin-login.png',
      alt: 'Login do painel administrativo do Mercadinho da 44',
      title: 'Painel administrativo protegido',
      text: 'Área administrativa com acesso protegido. A prévia mostra somente a tela de login, sem expor dados internos.'
    }
  ];

  let current = 0;

  function render() {
    const item = slides[current];
    previewImage.src = item.image;
    previewImage.alt = item.alt;
    previewTitle.textContent = item.title;
    previewText.textContent = item.text;
    previewStep.textContent = `${String(current + 1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
  }

  function step(direction) {
    current = (current + direction + slides.length) % slides.length;
    render();
  }

  document.querySelector('[data-open-mercadinho]').addEventListener('click', () => {
    current = 0;
    render();
    modal.showModal();
  });

  modal.querySelector('[data-close-mercadinho]').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
  });

  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));
  modal.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
}

setupPreview();

// O WhatsApp aceita o texto no link. No Instagram, a pessoa cola a mensagem no Direct.
function setupContact() {
  const instagram = document.getElementById('instagramContact');
  const dialog = document.getElementById('instagramDialog');
  if (!dialog?.showModal) return;

  const draft = document.getElementById('instagramMessage');
  const copy = document.getElementById('copyInstagram');
  const open = dialog.querySelector('.contact-skip');
  const hint = document.getElementById('instagramHint');
  const whatsapp = document.getElementById('whatsappContact');
  draft.value = new URL(whatsapp.href).searchParams.get('text');

  // O link ig.me é voltado ao app. No computador, use o perfil com a opção Mensagem.
  if (!matchMedia('(pointer: coarse)').matches) {
    open.href = instagram.href;
    hint.textContent = 'Edite se quiser. No perfil da ACS, clique em “Mensagem” e cole o texto no Direct.';
  }
  const initialHint = hint.textContent;

  instagram.setAttribute('aria-haspopup', 'dialog');
  instagram.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
  });
  dialog.querySelector('.contact-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  draft.addEventListener('input', () => {
    copy.disabled = !draft.value.trim();
    hint.textContent = initialHint;
    open.textContent = 'Abrir sem copiar';
  });

  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value.trim());
    } catch {
      draft.focus();
      draft.select();
      hint.textContent = 'O navegador bloqueou a cópia. Copie o texto selecionado e abra o Instagram.';
      open.textContent = 'Abrir Instagram ↗';
      return;
    }

    hint.textContent = 'Mensagem copiada! Agora é só colar no Direct da ACS.';
    open.textContent = 'Abrir Instagram ↗';
    if (dialog.open) open.click();
  });
}

setupContact();
