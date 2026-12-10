import Swal from 'sweetalert2';

export function swalToast(title, icon = 'success') {
  if (!title) return null;
  return Swal.fire({
    toast: true,
    position: 'top-end',
    icon,
    title: String(title),
    showConfirmButton: false,
    timer: 3200,
    timerProgressBar: true,
  });
}

export async function swalConfirm({
  title = 'Are you sure?',
  text = '',
  confirmText = 'Yes, Confirm',
  cancelText = 'Cancel',
  icon = 'warning',
} = {}) {
  const res = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
  });
  return Boolean(res.isConfirmed);
}

export function swalAlert({ title = 'Notice', text = '', icon = 'info' } = {}) {
  return Swal.fire({
    title,
    text,
    icon,
    confirmButtonText: 'OK',
  });
}

export default Swal;
