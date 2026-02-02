
(() => {
  document.addEventListener('DOMContentLoaded', () => {
    
    const navToggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.nav');
    if (navToggle && nav) {
      navToggle.addEventListener('click', () => nav.classList.toggle('open'));
    }

    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          history.pushState(null, '', a.getAttribute('href'));
        }
      });
    });

    
    const scrollBtn = document.getElementById('scrollTop');
    if (scrollBtn) {
      const showAt = 300;
      window.addEventListener('scroll', () => {
        scrollBtn.style.display = (window.scrollY > showAt) ? 'block' : 'none';
      });
      scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    const lazyImages = Array.from(document.querySelectorAll('img[data-src]'));
    if ('IntersectionObserver' in window && lazyImages.length) {
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            obs.unobserve(img);
          }
        });
      }, { rootMargin: '100px' });
      lazyImages.forEach(img => io.observe(img));
    } else {
  
      lazyImages.forEach(img => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
    }

  
    function showFormMessage(form, text, ok = true) {
      let msg = form.querySelector('.form-message');
      if (!msg) {
        msg = document.createElement('div');
        msg.className = 'form-message';
        form.prepend(msg);
      }
      msg.textContent = text;
      msg.style.color = ok ? 'green' : 'crimson';
    }

    document.querySelectorAll('form[data-validate]').forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          showFormMessage(form, 'Please fix errors in the form and resubmit.', false);
          return;
        }

        showFormMessage(form, 'Request submitted successfully — thank you!');
        const submitBtn = form.querySelector('[type="submit"], button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

     
        try {
          const data = new FormData(form);
          const obj = Object.fromEntries(data.entries());
          console.log('Contact form submission (simulated):', obj);

          try {
            const stored = JSON.parse(localStorage.getItem('orders') || '[]');
            const entry = Object.assign({}, obj, { created: new Date().toISOString() });
            stored.push(entry);
            localStorage.setItem('orders', JSON.stringify(stored));
          } catch (err) {
            console.warn('Failed to save order to localStorage', err);
          }
        } catch (err) {}

      
        setTimeout(() => {
          form.reset();
          if (submitBtn) submitBtn.disabled = false;
        }, 1500);
      });
    });

  
    const themeToggle = document.querySelector('.theme-toggle');
    const stored = localStorage.getItem('site-theme');
    if (stored) document.documentElement.setAttribute('data-theme', stored);
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') || 'light';
        const next = cur === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('site-theme', next);
      });
    }

   
    function handleFirstTab(e) {
      if (e.key === 'Tab') {
        document.documentElement.classList.add('user-is-tabbing');
        window.removeEventListener('keydown', handleFirstTab);
      }
    }
    window.addEventListener('keydown', handleFirstTab);
  });
})();


(function renderOrderLog() {
  document.addEventListener('DOMContentLoaded', () => {
    const list = document.getElementById('orders-list');
    if (!list) return;
    function formatDate(iso) {
      try { return new Date(iso).toLocaleString(); } catch { return iso; }
    }
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    if (!orders.length) {
      list.innerHTML = '<p>No orders yet.</p>';
      return;
    }
    const ul = document.createElement('ul');
    ul.style.listStyle = 'none';
    ul.style.padding = '0';
    orders.slice().reverse().forEach(o => {
      const li = document.createElement('li');
      li.style.border = '1px solid #ddd';
      li.style.padding = '12px';
      li.style.marginBottom = '10px';
      li.style.borderRadius = '6px';
      li.innerHTML = `<strong>Submitted:</strong> ${formatDate(o.created)}<br>
        <strong>Name:</strong> ${o.name || '-'}<br>
        <strong>Email:</strong> ${o.email || '-'}<br>
        <strong>Phone:</strong> ${o.phone || '-'}<br>
        <strong>Request Type:</strong> ${o['request-type'] || '-'}<br>
        <strong>Comments:</strong> ${o.comments || '-'}
      `;
      ul.appendChild(li);
    });
    list.innerHTML = '';
    list.appendChild(ul);

    const clear = document.getElementById('clear-orders');
    if (clear) {
      clear.addEventListener('click', () => {
        if (!confirm('Clear all saved orders?')) return;
        localStorage.removeItem('orders');
        list.innerHTML = '<p>No orders yet.</p>';
      });
    }
  });
})();