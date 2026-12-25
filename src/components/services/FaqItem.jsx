import { useId, useState } from 'react';

export default function FaqItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  const answerId = useId();

  return (
    <div className="faq-item">
      <h3>
        <button
          type="button"
          className="faq-question"
          aria-expanded={open}
          aria-controls={answerId}
          onClick={() => setOpen(!open)}
        >
          {question}
          <i className="fas fa-chevron-down" />
        </button>
      </h3>
      <p id={answerId} hidden={!open}>
        {answer}
      </p>
    </div>
  );
}
