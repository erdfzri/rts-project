import { useState } from 'react';
import { errorText } from './supabase';

/** A form that shows whether saving worked. `onSave` gets the field values. */
export default function SaveForm({ title, note, button, onSave, children }) {
  const [state, setState] = useState({});

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setState({ busy: true });
    try {
      const done = await onSave(Object.fromEntries(new FormData(form)), form);
      setState({ done });
    } catch (failure) {
      setState({ error: failure.userText ?? errorText(failure) });
    }
  };

  return (
    <form className="card form" onSubmit={submit} onChange={() => setState({})}>
      <div>
        <h2>{title}</h2>
        <p>{note}</p>
      </div>
      {children}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <div className="form-end">
        <span role="status">{state.done}</span>
        <button type="submit" className="button primary" disabled={state.busy}>
          {state.busy ? 'Menyimpan…' : button}
        </button>
      </div>
    </form>
  );
}

/** An error whose text is meant for the person filling in the form. */
export const invalid = (userText) => Object.assign(new Error(userText), { userText });
