import { useState } from 'react';

/** Form state that shows the server's own field errors and never reports success early. */
export function useForm(initial, submit) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const field = (name) => ({
    name,
    value: values[name] ?? '',
    error: errors[name],
    onChange: (event) => {
      const { value } = event.target;
      setValues((v) => ({ ...v, [name]: value }));
      setErrors((e) => ({ ...e, [name]: undefined }));
    },
  });
  const onSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setErrors({}); setMessage('');
    try {
      await submit(values);
    } catch (error) {
      setErrors(error.fields ?? {});
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };
  return { values, setValues, field, onSubmit, busy, message };
}
