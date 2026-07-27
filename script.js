// ── Utility: get today's date as YYYY-MM-DD ──
function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// ── Set min date on ALL date inputs (block past dates) ──
function setDateMins() {
  const today = todayStr();
  document.querySelectorAll('input[type="date"]').forEach(input => {
    input.min = today;
    // If a value is already set and is in the past, clear it
    if (input.value && input.value < today) {
      input.value = '';
    }
  });
}

// ── Nav scroll effect ──
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

// ── Scroll-reveal animation ──
const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ── Modal open / close ──
const modal = document.getElementById('availModal');

function openModal() {
  modal.classList.add('open');
  setDateMins(); // refresh mins each time modal opens
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

modal.addEventListener('click', e => {
  if (e.target === modal) closeModal();
});

// Close modal on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ── Mobile hamburger / drawer ──
const hamburger = document.getElementById('navHamburger');
const drawer = document.getElementById('navDrawer');

function closeDrawer() {
  hamburger.classList.remove('open');
  drawer.classList.remove('open');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  const isOpen = drawer.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close drawer when clicking outside
document.addEventListener('click', e => {
  if (
    drawer.classList.contains('open') &&
    !drawer.contains(e.target) &&
    !hamburger.contains(e.target)
  ) {
    closeDrawer();
  }
});

// ── Enquiry form validation ──
function submitEnquiry() {
  const msg = document.getElementById('enquiryMsg');
  if (!msg) return;

  const val = msg.value.trim();
  if (val.length < 5) {
    msg.style.borderColor = '#c0392b';
    msg.focus();
    // Show inline hint
    let hint = document.getElementById('msgHint');
    if (!hint) {
      hint = document.createElement('p');
      hint.id = 'msgHint';
      hint.style.cssText = 'font-size:11px;color:#c0392b;margin-top:-8px;margin-bottom:6px;font-family:Lora,serif;';
      msg.parentNode.insertBefore(hint, msg.nextSibling);
    }
    hint.textContent = 'Message must be at least 5 characters.';
    return;
  }

  // Clear error state if valid
  msg.style.borderColor = '';
  const hint = document.getElementById('msgHint');
  if (hint) hint.remove();

  // Proceed (you can wire up real submission here)
  alert('Thank you! Your enquiry has been received. We will get back to you shortly.');
}

// ── Gmail compose ──
// Opens Gmail with the resort's address pre-filled so user can write their query
function openGmailCompose() {
  const to      = 'reservations@mansionresorts.com';
  const subject = encodeURIComponent('Reservation Enquiry — Mansion Resorts');
  const body    = encodeURIComponent('Dear Mansion Resorts Team,\n\nI would like to enquire about a stay at your resort.\n\n');
  window.open(
    `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${subject}&body=${body}`,
    '_blank',
    'noopener'
  );
}

// Live clear error on message field
document.addEventListener('DOMContentLoaded', () => {
  setDateMins();

  // ── Name field: letters & spaces only ──
  const nameInput = document.getElementById('enquiryName');
  const nameHint  = document.getElementById('nameHint');
  if (nameInput) {
    // Block non-letter keystrokes in real time
    nameInput.addEventListener('keypress', e => {
      if (!/[A-Za-z\s]/.test(e.key)) {
        e.preventDefault();
        showNameError();
      }
    });

    // Also catch paste events — strip non-letters
    nameInput.addEventListener('paste', e => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text');
      const clean  = pasted.replace(/[^A-Za-z\s]/g, '');
      // Insert at cursor position
      const start = nameInput.selectionStart;
      const end   = nameInput.selectionEnd;
      const current = nameInput.value;
      nameInput.value = current.slice(0, start) + clean + current.slice(end);
      if (pasted !== clean) showNameError();
      else clearNameError();
    });

    nameInput.addEventListener('input', () => {
      // Strip anything that sneaked in (e.g. mobile autocorrect)
      const cleaned = nameInput.value.replace(/[^A-Za-z\s]/g, '');
      if (cleaned !== nameInput.value) {
        nameInput.value = cleaned;
        showNameError();
      } else {
        clearNameError();
      }
    });

    nameInput.addEventListener('blur', () => {
      if (nameInput.value.trim().length > 0) clearNameError();
    });
  }

  function showNameError() {
    if (nameHint) nameHint.style.display = 'block';
    if (nameInput) nameInput.style.borderColor = '#c0392b';
    setTimeout(clearNameError, 2200);
  }
  function clearNameError() {
    if (nameHint) nameHint.style.display = 'none';
    if (nameInput) nameInput.style.borderColor = '';
  }

  const msg = document.getElementById('enquiryMsg');
  if (msg) {
    msg.addEventListener('input', () => {
      if (msg.value.trim().length >= 5) {
        msg.style.borderColor = '';
        const hint = document.getElementById('msgHint');
        if (hint) hint.remove();
      }
    });
  }

  // Sync check-out min with check-in value (enquiry form)
  const checkin = document.getElementById('enquiryCheckin');
  const checkout = document.getElementById('enquiryCheckout');
  if (checkin && checkout) {
    checkin.addEventListener('change', () => {
      if (checkin.value) {
        checkout.min = checkin.value;
        if (checkout.value && checkout.value <= checkin.value) {
          checkout.value = '';
        }
      }
    });
  }

  // Sync check-out min with check-in value (modal)
  const mCheckin = document.getElementById('modalCheckin');
  const mCheckout = document.getElementById('modalCheckout');
  if (mCheckin && mCheckout) {
    mCheckin.addEventListener('change', () => {
      if (mCheckin.value) {
        mCheckout.min = mCheckin.value;
        if (mCheckout.value && mCheckout.value <= mCheckin.value) {
          mCheckout.value = '';
        }
      }
    });
  }
});