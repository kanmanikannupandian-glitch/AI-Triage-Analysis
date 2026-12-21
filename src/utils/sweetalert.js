import Swal from 'sweetalert2';

export const showSuccess = (title, text = '') => {
  return Swal.fire({
    title,
    text,
    icon: 'success',
    confirmButtonColor: '#0d9488', // teal-600
    confirmButtonText: 'OK',
    customClass: {
      popup: 'rounded-3xl font-sans shadow-2xl',
      confirmButton: 'px-5 py-2.5 rounded-xl font-bold text-xs bg-teal-600 hover:bg-teal-700 text-white',
    },
  });
};

export const showError = (title, text = '') => {
  return Swal.fire({
    title,
    text,
    icon: 'error',
    confirmButtonColor: '#e11d48', // rose-600
    confirmButtonText: 'Dismiss',
    customClass: {
      popup: 'rounded-3xl font-sans shadow-2xl',
      confirmButton: 'px-5 py-2.5 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white',
    },
  });
};

export const showConfirm = async (title, text, confirmText = 'Yes, proceed', icon = 'warning') => {
  const result = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: confirmText,
    cancelButtonText: 'Cancel',
    customClass: {
      popup: 'rounded-3xl font-sans shadow-2xl',
      confirmButton: 'px-5 py-2.5 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white',
      cancelButton: 'px-5 py-2.5 rounded-xl font-bold text-xs bg-slate-500 hover:bg-slate-600 text-white',
    },
  });
  return result.isConfirmed;
};

export const showPrompt = async (title, inputPlaceholder = 'Enter reason...', confirmText = 'Submit') => {
  const result = await Swal.fire({
    title,
    input: 'text',
    inputPlaceholder,
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: confirmText,
    cancelButtonText: 'Cancel',
    inputValidator: (value) => {
      if (!value || !value.trim()) {
        return 'You must enter a reason!';
      }
    },
    customClass: {
      popup: 'rounded-3xl font-sans shadow-2xl',
      confirmButton: 'px-5 py-2.5 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white',
      cancelButton: 'px-5 py-2.5 rounded-xl font-bold text-xs bg-slate-500 hover:bg-slate-600 text-white',
    },
  });
  return result.isConfirmed ? result.value : null;
};
