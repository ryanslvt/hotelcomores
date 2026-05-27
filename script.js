/* ================================================================
   COMORES RESORT DÉMO — script.js
   JavaScript Vanilla ultra-léger pour l'interactivité
   ================================================================
   Fonctionnalités :
   1.  Navigation fixe — effet de scroll (fond opaque)
   2.  Menu hamburger mobile (toggle)
   3.  Fermeture du menu en cliquant sur un lien
   4.  Mise en surbrillance du lien actif (ScrollSpy)
   5.  Animations au scroll (observer AOS simplifié)
   6.  Validation et soumission du formulaire de contact
   7.  Date minimum automatique pour les champs date
   8.  Bouton WhatsApp flottant avec message dynamique
   9.  Mise à jour du message WhatsApp selon le formulaire
================================================================ */

'use strict';

/* ────────────────────────────────────────────────────────────────
   UTILITAIRE : attend que le DOM soit chargé
──────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  /* ──────────────────────────────────────────────────────────────
     1. NAVIGATION — EFFET AU SCROLL
     Ajoute la classe .header--scrolled après 50px de défilement
  ────────────────────────────────────────────────────────────── */
  const header = document.getElementById('header');

  function handleHeaderScroll() {
    if (window.scrollY > 50) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  }

  // Écoute le scroll avec optimisation passive (performance mobile)
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  // Appel initial pour gérer le cas d'un rechargement en cours de page
  handleHeaderScroll();


  /* ──────────────────────────────────────────────────────────────
     2. MENU HAMBURGER MOBILE — TOGGLE
  ────────────────────────────────────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('nav__menu--open');
      hamburger.classList.toggle('open', isOpen);
      // Accessibilité : mise à jour de l'attribut aria
      hamburger.setAttribute('aria-expanded', isOpen.toString());
      // Bloque le scroll du body quand le menu est ouvert
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }


  /* ──────────────────────────────────────────────────────────────
     3. FERMETURE DU MENU EN CLIQUANT SUR UN LIEN
  ────────────────────────────────────────────────────────────── */
  const navLinks = document.querySelectorAll('.nav__link');

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('nav__menu--open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });


  /* ──────────────────────────────────────────────────────────────
     4. SCROLLSPY — LIEN ACTIF EN FONCTION DE LA SECTION VISIBLE
     Met à jour la classe .active sur le lien de navigation
     correspondant à la section actuellement visible
  ────────────────────────────────────────────────────────────── */
  const sections    = document.querySelectorAll('section[id], div[id="accueil"]');
  const navLinkMap  = {};

  // Construit un dictionnaire : id de section → élément de lien
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      navLinkMap[href.substring(1)] = link;
    }
  });

  // Observe les sections avec IntersectionObserver (performant sur mobile)
  const scrollSpyObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Retire le .active de tous les liens
        Object.values(navLinkMap).forEach(l => l.classList.remove('active'));
        // Ajoute .active sur le lien correspondant
        const activeLink = navLinkMap[entry.target.id];
        if (activeLink) activeLink.classList.add('active');
      }
    });
  }, {
    rootMargin: '-40% 0px -55% 0px', // Zone de détection au milieu de l'écran
    threshold: 0
  });

  document.querySelectorAll('section[id]').forEach(section => {
    scrollSpyObserver.observe(section);
  });


  /* ──────────────────────────────────────────────────────────────
     5. ANIMATIONS AU SCROLL — AOS (Animate On Scroll) SIMPLIFIÉ
     Anime les éléments [data-aos] quand ils entrent dans la vue
     Aucune dépendance externe — allège la page pour la 4G/5G
  ────────────────────────────────────────────────────────────── */
  const aosElements = document.querySelectorAll('[data-aos]');

  if (aosElements.length > 0) {
    const aosObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('aos-animate');
          // Une fois animé, on n'observe plus (performance)
          aosObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,     // Déclenche quand 12% de l'élément est visible
      rootMargin: '0px 0px -40px 0px'
    });

    aosElements.forEach(el => aosObserver.observe(el));
  }


  /* ──────────────────────────────────────────────────────────────
     6. FORMULAIRE DE CONTACT — VALIDATION & SOUMISSION
     Validation côté client simple et accessible
     ⚠ Pour une vraie soumission, connecte à Formspree / EmailJS
  ────────────────────────────────────────────────────────────── */
  const contactForm  = document.getElementById('contactForm');
  const formSuccess  = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();

      // ─── Validation simple des champs requis ───
      const name     = document.getElementById('name');
      const checkin  = document.getElementById('checkin');
      const checkout = document.getElementById('checkout');
      let isValid = true;

      // Réinitialise les erreurs visuelles
      [name, checkin, checkout].forEach(field => {
        field.style.borderColor = '';
      });

      // Vérifie le nom
      if (!name.value.trim()) {
        name.style.borderColor = '#ef4444';
        name.focus();
        isValid = false;
      }
      // Vérifie la date d'arrivée
      else if (!checkin.value) {
        checkin.style.borderColor = '#ef4444';
        checkin.focus();
        isValid = false;
      }
      // Vérifie la date de départ
      else if (!checkout.value) {
        checkout.style.borderColor = '#ef4444';
        checkout.focus();
        isValid = false;
      }
      // Vérifie que départ > arrivée
      else if (new Date(checkout.value) <= new Date(checkin.value)) {
        checkout.style.borderColor = '#ef4444';
        checkout.focus();
        isValid = false;
        alert('La date de départ doit être après la date d\'arrivée.');
      }

      if (!isValid) return;

      // ─── Simulation d'envoi (remplace par ton intégration réelle) ───
      // Pour utiliser Formspree : ajoute action="https://formspree.io/f/TONID" au formulaire
      // Pour utiliser EmailJS  : appelle emailjs.sendForm() ici

      const submitBtn = contactForm.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi en cours...';

      // Simule un délai réseau de 1.5 secondes
      setTimeout(() => {
        // Affiche le message de succès
        formSuccess.classList.add('visible');
        // Réinitialise le formulaire
        contactForm.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = 'Envoyer ma demande';

        // ─── Alternative WhatsApp : ouvre WhatsApp avec les données du formulaire ───
        // Décommente les lignes ci-dessous pour rediriger vers WhatsApp après soumission :
        // const nom      = name.value;
        // const arrivee  = checkin.value;
        // const depart   = checkout.value;
        // const type     = document.getElementById('roomtype').value || 'non précisé';
        // const msg = `Bonjour [Hôtel], je m'appelle ${nom} et souhaite réserver du ${arrivee} au ${depart} - ${type}.`;
        // window.open(`https://wa.me/2697000000?text=${encodeURIComponent(msg)}`, '_blank');

        // Cache le message de succès après 5 secondes
        setTimeout(() => {
          formSuccess.classList.remove('visible');
        }, 5000);

      }, 1500);

      // ─── Mise à jour du bouton WhatsApp principal ─── (voir section 9)
      updateWhatsAppLink();
    });
  }


  /* ──────────────────────────────────────────────────────────────
     7. DATES MINIMUM AUTOMATIQUES
     Empêche de sélectionner des dates passées dans le formulaire
  ────────────────────────────────────────────────────────────── */
  const checkinInput  = document.getElementById('checkin');
  const checkoutInput = document.getElementById('checkout');

  if (checkinInput && checkoutInput) {
    // Date d'aujourd'hui au format YYYY-MM-DD (requis par input[type=date])
    const today = new Date().toISOString().split('T')[0];
    checkinInput.min = today;

    // Quand l'arrivée change, la date min du départ devient l'arrivée + 1 jour
    checkinInput.addEventListener('change', () => {
      if (checkinInput.value) {
        const nextDay = new Date(checkinInput.value);
        nextDay.setDate(nextDay.getDate() + 1);
        checkoutInput.min = nextDay.toISOString().split('T')[0];
        // Si départ déjà renseigné et invalide, le réinitialise
        if (checkoutInput.value && new Date(checkoutInput.value) <= new Date(checkinInput.value)) {
          checkoutInput.value = '';
        }
      }
    });
  }


  /* ──────────────────────────────────────────────────────────────
     8. BOUTON WHATSAPP FLOTTANT — APPARITION RETARDÉE
     Apparaît après 3 secondes pour ne pas surcharger visuellement
  ────────────────────────────────────────────────────────────── */
  const whatsappFloat = document.getElementById('whatsappFloat');

  if (whatsappFloat) {
    // Masqué au départ via opacity 0 et scale 0
    whatsappFloat.style.opacity = '0';
    whatsappFloat.style.transform = 'scale(0)';
    whatsappFloat.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

    setTimeout(() => {
      whatsappFloat.style.opacity  = '1';
      whatsappFloat.style.transform = 'scale(1)';
    }, 3000);
  }


  /* ──────────────────────────────────────────────────────────────
     9. MISE À JOUR DYNAMIQUE DU LIEN WHATSAPP
     Si l'utilisateur remplit le formulaire, le lien WhatsApp
     principal inclut ses informations pour pré-remplir le message
  ────────────────────────────────────────────────────────────── */
  const whatsappMainBtn = document.getElementById('whatsappMain');

  function updateWhatsAppLink() {
    if (!whatsappMainBtn) return;

    const nom      = document.getElementById('name')?.value?.trim();
    const arrivee  = document.getElementById('checkin')?.value;
    const depart   = document.getElementById('checkout')?.value;
    const typeRoom = document.getElementById('roomtype')?.value;

    // Construit le message personnalisé si les champs sont remplis
    if (nom || arrivee) {
      let message = `Bonjour [Nom de l'hôtel], je m'appelle ${nom || 'un voyageur'}.`;
      if (arrivee) message += ` Je souhaite réserver du ${formatDate(arrivee)}`;
      if (depart)  message += ` au ${formatDate(depart)}`;
      if (typeRoom && typeRoom !== '') {
        const labels = {
          'standard': 'une Chambre Standard / Double',
          'bungalow': 'un Bungalow Vue Océan',
          'suite':    'la Suite Premium / Familiale',
          'autre':    'un hébergement (à discuter)'
        };
        message += ` en ${labels[typeRoom] || typeRoom}`;
      }
      message += `. Pouvez-vous confirmer la disponibilité et le tarif ?`;

      // Met à jour le href du bouton WhatsApp principal
      whatsappMainBtn.href = `https://wa.me/2697000000?text=${encodeURIComponent(message)}`;
    }
  }

  // Écoute les changements sur les champs du formulaire pour mise à jour en temps réel
  ['name', 'checkin', 'checkout', 'roomtype'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', updateWhatsAppLink);
    document.getElementById(id)?.addEventListener('input',  updateWhatsAppLink);
  });


  /* ──────────────────────────────────────────────────────────────
     UTILITAIRE : formatDate
     Formate une date ISO (2025-07-15) en format lisible (15/07/2025)
  ────────────────────────────────────────────────────────────── */
  function formatDate(isoDate) {
    if (!isoDate) return '';
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
  }


  /* ──────────────────────────────────────────────────────────────
     10. DÉFILEMENT FLUIDE POUR LES ANCRES INTERNES
     Fallback pour les navigateurs qui ne supportent pas
     scroll-behavior: smooth nativement
  ────────────────────────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const headerHeight = header ? header.offsetHeight : 70;
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    });
  });


  /* ──────────────────────────────────────────────────────────────
     11. GESTION DU CLIC SUR LE FOND DU MENU MOBILE
     Ferme le menu si on clique en dehors (sur l'overlay)
  ────────────────────────────────────────────────────────────── */
  if (navMenu) {
    navMenu.addEventListener('click', (e) => {
      // Ferme seulement si on clique directement sur le fond
      if (e.target === navMenu) {
        navMenu.classList.remove('nav__menu--open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }


  /* ──────────────────────────────────────────────────────────────
     12. PRÉCHARGEMENT PROGRESSIF DES IMAGES HORS-ÉCRAN
     Optimise la consommation de data sur réseau mobile
     (Les images avec loading="lazy" se chargent automatiquement,
     ce bloc est un fallback pour les anciens navigateurs)
  ────────────────────────────────────────────────────────────── */
  if (!('loading' in HTMLImageElement.prototype)) {
    // Fallback : charge les images lazy manuellement via IntersectionObserver
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');

    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
            }
            imageObserver.unobserve(img);
          }
        });
      });

      lazyImages.forEach(img => imageObserver.observe(img));
    }
  }

  /* ──────────────────────────────────────────────────────────────
     FIN DE L'INITIALISATION
     Tout est prêt — le site est fonctionnel.
     Pour personnaliser :
     ✏ Remplace "2697000000" par ton vrai numéro WhatsApp
     ✏ Connecte le formulaire à Formspree ou EmailJS
     ✏ Remplace les URLs Unsplash par tes vraies photos
  ────────────────────────────────────────────────────────────── */
  console.log('🌴 Comores Resort Démo — Site initialisé avec succès.');

}); // Fin DOMContentLoaded
