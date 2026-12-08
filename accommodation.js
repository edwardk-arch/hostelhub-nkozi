// Existing booking-form JavaScript isolated to accommodation.html.
const overlay = document.getElementById('bookingOverlay');
    const bookingForm = document.getElementById('bookingForm');
    const panels = [...document.querySelectorAll('.booking-panel')];
    const stepMarkers = [...document.querySelectorAll('.step')];
    let activeStep = 1;
    const priceByRoom = {
      'Double room|hall': 'UGX 500,000', 'Single room|hall': 'UGX 1,000,000',
      'Double room|Katonga Hostel': 'UGX 650,000', 'Self-contained|Katonga Hostel': 'UGX 1,600,000',
      'Studio apartment|Katonga Hostel': 'UGX 2,000,000'
    };
    const genderByProperty = {
      'Michael Hall': 'Boys’ hall', 'Onyango Hall': 'Boys’ hall',
      'Campbell Hall': 'Girls’ hall', 'Mukasa Hall': 'Girls’ hall', 'Martyrs Hall': 'Girls’ hall',
      'Haflet Hall': 'Girls’ hall', 'Carabine Hall': 'Girls’ hall', 'Katonga Hostel': 'Both genders'
    };
    const roomsByProperty = {
      'Michael Hall': ['Double room', 'Single room'], 'Onyango Hall': ['Double room'],
      'Campbell Hall': ['Double room', 'Single room'], 'Mukasa Hall': ['Double room', 'Single room'],
      'Martyrs Hall': ['Double room', 'Single room'], 'Haflet Hall': ['Double room', 'Single room'],
      'Carabine Hall': ['Double room', 'Single room'],
      'Katonga Hostel': ['Double room', 'Self-contained', 'Studio apartment']
    };
    const focusableInDialog = () => [...overlay.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled])')].filter(el => el.offsetParent !== null);
    function showPanel(step) {
      activeStep = step;
      panels.forEach(panel => { panel.hidden = panel.dataset.panel !== String(step); });
      stepMarkers.forEach((marker, i) => { marker.classList.toggle('active', i + 1 === step); marker.classList.toggle('done', i + 1 < step); });
      const current = overlay.querySelector(`[data-panel="${step}"]`);
      current?.querySelector('.booking-error')?.replaceChildren();
      overlay.querySelector('.booking-dialog').scrollTop = 0;
    }
    function setRoomAndPrice(property, room, price) {
      document.getElementById('bookingProperty').value = property;
      const roomSelect = document.getElementById('bookingRoom');
      const availableRooms = roomsByProperty[property] || [];
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = property ? 'Select room type' : 'Select accommodation first';
      roomSelect.replaceChildren(placeholder);
      availableRooms.forEach(roomName => {
        const option = document.createElement('option');
        option.value = roomName;
        option.textContent = roomName;
        roomSelect.append(option);
      });
      roomSelect.value = availableRooms.includes(room) ? room : '';
      document.getElementById('bookingGender').value = genderByProperty[property] || '';
      bookingForm.dataset.price = price || priceByRoom[`${room}|${property === 'Katonga Hostel' ? 'Katonga Hostel' : 'hall'}`] || 'To be confirmed';
    }
    function openBooking(details = {}) {
      setRoomAndPrice(details.property || '', details.room || '', details.price || '');
      document.getElementById('bookingTitle').textContent = details.property ? `Request ${details.room.toLowerCase()} at ${details.property}` : 'Request a room';
      bookingForm.reset();
      // Restore preselected fields after reset.
      setRoomAndPrice(details.property || '', details.room || '', details.price || '');
      showPanel(1);
      overlay.hidden = false;
      document.body.classList.add('modal-open');
      setTimeout(() => document.getElementById('firstName').focus(), 40);
    }
    function closeBooking() { overlay.hidden = true; document.body.classList.remove('modal-open'); }
    document.querySelectorAll('.book-trigger').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      openBooking({ property: button.dataset.property, room: button.dataset.room, price: button.dataset.price });
    }));
    document.querySelectorAll('.property-card').forEach(card => {
      const firstRoom = card.querySelector('.book-trigger');
      const openDefault = () => openBooking({ property: firstRoom.dataset.property, room: firstRoom.dataset.room, price: firstRoom.dataset.price });
      const propertyName = firstRoom.dataset.property;
      card.tabIndex = 0;
      card.setAttribute('aria-label', `Click to request a room at ${propertyName}. Use the room buttons to choose another room type.`);
      card.addEventListener('click', event => {
        if (event.target.closest('button, a')) return;
        openDefault();
      });
      card.addEventListener('keydown', event => {
        if ((event.key === 'Enter' || event.key === ' ') && event.target === card) {
          event.preventDefault();
          openDefault();
        }
      });
    });
    document.getElementById('closeBooking').addEventListener('click', closeBooking);
    document.getElementById('finishBooking').addEventListener('click', closeBooking);
    overlay.addEventListener('click', event => { if (event.target === overlay) closeBooking(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !overlay.hidden) closeBooking();
      if (event.key === 'Tab' && !overlay.hidden) {
        const list = focusableInDialog(); const first = list[0]; const last = list[list.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    document.getElementById('bookingProperty').addEventListener('change', event => setRoomAndPrice(event.target.value, '', ''));
    document.getElementById('bookingRoom').addEventListener('change', () => { bookingForm.dataset.price = ''; });
    function setError(panel, text) { panel.querySelector('.booking-error').textContent = text || ''; }
    function validFields(panel) {
      const requiredFields = [...panel.querySelectorAll('[required]')].filter(el => !el.closest('[hidden]'));
      for (const field of requiredFields) {
        if (!field.value.trim() || !field.checkValidity()) { field.reportValidity(); field.focus(); return false; }
      }
      return true;
    }
    function currentPrice() {
      const property = document.getElementById('bookingProperty').value;
      const room = document.getElementById('bookingRoom').value;
      return bookingForm.dataset.price || priceByRoom[`${room}|${property === 'Katonga Hostel' ? 'Katonga Hostel' : 'hall'}`] || 'To be confirmed';
    }
    function buildReview() {
      const f = new FormData(bookingForm);
      const rows = [
        ['Name', `${f.get('firstName')} ${f.get('lastName')}`], ['Email', f.get('email')], ['Phone', f.get('phone')],
        ['Accommodation', f.get('property')], ['Room', f.get('room')], ['Hall category', f.get('gender') || ''],
        ['Preferred arrival', f.get('arrival')], ['Length of stay', f.get('duration') || 'Not specified'], ['Listed rate', currentPrice()]
      ];
      const dl = document.getElementById('reviewDetails'); dl.replaceChildren();
      rows.forEach(([term, value]) => { const dt = document.createElement('dt'); dt.textContent = term; const dd = document.createElement('dd'); dd.textContent = value; dl.append(dt, dd); });
    }
    document.querySelectorAll('.next-step').forEach(button => button.addEventListener('click', () => {
      const panel = button.closest('.booking-panel');
      if (activeStep === 1 && !validFields(panel)) return;
      if (activeStep === 2 && !validFields(panel)) return;
      if (activeStep === 2) buildReview();
      setError(panel, ''); showPanel(Math.min(activeStep + 1, 4));
    }));
    document.querySelectorAll('.prev-step').forEach(button => button.addEventListener('click', () => showPanel(Math.max(activeStep - 1, 1))));
    bookingForm.addEventListener('submit', event => {
      event.preventDefault();
      if (activeStep !== 4) return;
      showPanel('success');
      stepMarkers.forEach(marker => marker.classList.add('done'));
    });
