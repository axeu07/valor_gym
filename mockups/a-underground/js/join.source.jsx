import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Theme, defineTheme } from '@astryxdesign/core/theme';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Button } from '@astryxdesign/core/Button';
import { Slider } from '@astryxdesign/core/Slider';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';

const both = (v) => [v, v];
const make = (name, t) => defineTheme({
  name, radius: { base: 0, multiplier: 0 },
  tokens: {
    '--color-accent': both(t.accent), '--color-on-accent': both(t.onAccent),
    '--color-text-primary': both(t.ink), '--color-text-secondary': both(t.soft),
    '--color-background-surface': both(t.paper), '--color-background-card': both(t.paper),
    '--color-border': both('#858585'), '--color-border-emphasized': both('#858585'), '--color-border-control': both('#858585'),
    '--color-text-error': both('#FF8A7A'), '--color-border-error': both('#FF8A7A'), '--color-error': both('#FF8A7A'),
    '--size-element-lg': '52px',
  },
});
const valor = make('valor-underground', { accent: '#C8FF00', onAccent: '#080808', ink: '#F5F5F2', soft: '#B4B4B0', paper: '#080808' });
const tell = (type, detail) => window.dispatchEvent(new CustomEvent(type, { detail }));
const TIMES = ['Early', 'Morning', 'Evening'];

function Join() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [time, setTime] = useState('Morning');
  const [bad, setBad] = useState({});
  useEffect(() => { tell('valor:form', { name, phone, time }); }, [name, phone, time]);
  const send = (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    const wrong = { name: !name.trim(), phone: digits.length > 0 && digits.length < 10 };
    setBad(wrong);
    if (wrong.name || wrong.phone) { document.querySelector(`#join-form input[name=${wrong.name ? 'name' : 'phone'}]`)?.focus(); return; }
    window.VALOR_PASS.send();
  };
  return (
    <Theme theme={valor} mode="dark">
      <form className="jf" onSubmit={send} noValidate>
        <SegmentedControl label="Time of day" value={time} onChange={setTime} size="lg" layout="fill">
          {TIMES.map((t) => <SegmentedControlItem key={t} value={t} label={t} />)}
        </SegmentedControl>
        <TextInput label="Your name" size="lg" value={name} width="100%" autoComplete="name" htmlName="name"
          onChange={(v) => { setName(v); if (v.trim()) setBad((b) => ({ ...b, name: false })); }}
          status={bad.name ? { type: 'error', message: 'Add your name so the team knows who is coming' } : undefined} />
        <TextInput label="Another phone number" isOptional size="lg" type="tel" value={phone} width="100%" autoComplete="tel" htmlName="phone"
          onChange={(v) => { setPhone(v); setBad((b) => ({ ...b, phone: false })); }}
          status={bad.phone ? { type: 'error', message: 'That number looks short. It needs 10 digits' } : undefined} />
        <Button type="submit" variant="primary" size="lg" label="Send it on WhatsApp" />
      </form>
    </Theme>
  );
}

function Bmi() {
  const [h, setH] = useState(172);
  const [w, setW] = useState(72);
  useEffect(() => { tell('valor:bmi', { h, w }); }, [h, w]);
  return (
    <Theme theme={valor} mode="dark">
      <div className="bf">
        <Slider label="Height" min={140} max={205} value={h} onChange={setH} formatValue={(v) => `${v} cm`} valueDisplay="text" width="100%" />
        <Slider label="Weight" min={40} max={150} value={w} onChange={setW} formatValue={(v) => `${v} kg`} valueDisplay="text" width="100%" />
      </div>
    </Theme>
  );
}
createRoot(document.getElementById('join-form')).render(<Join />);
createRoot(document.getElementById('bmi-form')).render(<Bmi />);
