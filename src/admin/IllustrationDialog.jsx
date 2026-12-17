import React, { useEffect, useState } from 'react';
import { useStrapiApp } from '@strapi/strapi/admin';
import { Modal, Button, Flex, Typography } from '@strapi/design-system';
import { styled } from 'styled-components';
import { IMAGE_SIZES, IMAGE_POSITIONS } from './illustration';

const Content = styled(Modal.Content)`
  && {
    display: flex;
    flex-direction: column;
    max-height: calc(100vh - 32px);
    max-height: calc(100dvh - 32px);
    overflow: hidden;
  }
  > header { flex-shrink: 0; }
`;
const Form = styled.form`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
`;
const Fields = styled.div`
  padding: 24px;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  overflow-wrap: anywhere;
  label { display: grid; gap: 8px; margin-bottom: 18px; font-weight: 600; }
  input, select { width: 100%; padding: 10px; border: 1px solid ${({theme}) => theme.colors.neutral300}; border-radius: 4px; background: ${({theme}) => theme.colors.neutral0}; color: ${({theme}) => theme.colors.neutral800}; font: inherit; font-weight: 400; }
  p { margin: 10px 0; }
  img { display: block; max-width: 180px; max-height: 110px; object-fit: contain; margin: 10px 0; }
`;
function GalleryFields({ items, setItems, choose, previewUrl }) {
  const update = (index, patch) => setItems(items.map((item, i) => i === index ? { ...item, ...patch } : item));
  const move = (index, direction) => {
    const next = [...items];
    next.splice(index + direction, 0, ...next.splice(index, 1));
    setItems(next);
  };
  return <>
    <Button type="button" onClick={() => choose('gallery')}>Dodaj zdjęcia z biblioteki</Button>
    <p>Możesz wybrać kilka zdjęć naraz. Kliknięcie miniatury w artykule otworzy pełny obraz.</p>
    {items.map((item, i) => <section key={i} aria-label={`Zdjęcie ${i + 1}`}>
      <Flex gap={3} wrap="wrap">
        <Typography fontWeight="bold">{i + 1}.</Typography>
        <img loading="lazy" src={previewUrl(item.src)} alt={item.alt} />
        <Button type="button" variant="secondary" disabled={!i} onClick={() => move(i, -1)}>W górę</Button>
        <Button type="button" variant="secondary" disabled={i === items.length - 1} onClick={() => move(i, 1)}>W dół</Button>
        <Button type="button" variant="danger-light" onClick={() => setItems(items.filter((_, n) => n !== i))}>Usuń zdjęcie</Button>
      </Flex>
      <Flex gap={2} wrap="wrap" paddingBottom={3}>
        <Button type="button" variant="secondary" onClick={() => choose({ index: i, field: 'src' })}>Zmień miniaturę</Button>
        <Button type="button" variant="secondary" onClick={() => choose({ index: i, field: 'href' })}>Zmień powiększenie</Button>
        <a href={previewUrl(item.href)} target="_blank" rel="noopener noreferrer">Podgląd powiększenia</a>
      </Flex>
      <label>Tekst alternatywny (alt)<input value={item.alt} onChange={event => update(i, { alt: event.target.value })} /></label>
      <label>Opis powiększenia (title)<input value={item.title} onChange={event => update(i, { title: event.target.value })} /></label>
    </section>)}
  </>;
}

export default function IllustrationDialog() {
  const components = useStrapiApp('IllustrationDialog', state => state.components);
  const MediaLibrary = components['media-library'];
  const [request, setRequest] = useState(null);
  const [values, setValues] = useState(null);
  const [picker, setPicker] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const open = event => {
      if (event.detail.handled) return;
      event.detail.handled = true;
      setRequest(event.detail); setValues(event.detail.values); setError(''); setPicker(null);
    };
    window.addEventListener('sumer:illustration', open);
    return () => window.removeEventListener('sumer:illustration', open);
  }, []);
  if (!request || !values) return null;
  const close = () => { setRequest(null); setPicker(null); setError(''); };
  const change = (name, value) => setValues(previous => ({ ...previous, [name]: value }));
  const previewUrl = url => url?.startsWith('/') ? `${window.strapi?.backendURL || ''}${url}` : url;
  const selectAssets = files => {
    if (request.gallery) {
      if (!files.length || files.some(file => !file.mime?.startsWith('image/'))) {
        setPicker(null);
        setError('Wybierz pliki graficzne.');
        return;
      }
      if (picker === 'gallery') {
        setValues(previous => [...previous, ...files.map(file => ({
          src: file.formats?.thumbnail?.url || file.url,
          href: file.url, alt: file.alternativeText || '', title: file.caption || '',
        }))]);
      } else {
        setValues(previous => previous.map((item, i) => i === picker.index
          ? { ...item, [picker.field]: files[0].url } : item));
      }
      setPicker(null);
      setError('');
      return;
    }
    if (files.length !== 1 || !files[0].mime?.startsWith('image/')) { setError('Wybierz jeden plik graficzny.'); return; }
    const asset = files[0];
    setValues(previous => ({ ...previous, [picker]: { id: asset.id, url: asset.url, name: asset.name }, ...(picker === 'thumbnail' && !previous.alt && asset.alternativeText ? { alt: asset.alternativeText } : {}) }));
    setPicker(null); setError('');
  };
  const save = event => {
    event.preventDefault();
    try { request.save(values); close(); } catch (failure) { setError(failure.message); }
  };
  const mediaField = (name, label, optional) => <div>
    <Typography fontWeight="bold">{label}</Typography>
    {values[name] && <><p>{values[name].name}</p><img src={previewUrl(values[name].url)} alt="" /></>}
    <Flex gap={2} paddingBottom={4}>
      <Button type="button" variant="secondary" onClick={() => setPicker(name)}>Wybierz z biblioteki mediów</Button>
      {optional && values[name] && <Button type="button" variant="tertiary" onClick={() => change(name, null)}>Bez powiększenia</Button>}
    </Flex>
  </div>;
  return <>
    <Modal.Root open={!picker} onOpenChange={open => { if (!open && !picker) close(); }}>
      <Content>
        <Modal.Header><Modal.Title>{request.gallery ? 'Galeria zdjęć' : 'Ilustracja'}</Modal.Title></Modal.Header>
        <Form onSubmit={save}>
          <Fields tabIndex={0} role="region" aria-label={request.gallery ? 'Ustawienia galerii' : 'Ustawienia ilustracji'}>
          {request.gallery ? <GalleryFields items={values} setItems={setValues} choose={setPicker} previewUrl={previewUrl} /> : <>
          {mediaField('thumbnail', 'Miniatura wyświetlana w artykule', false)}
          {mediaField('full', 'Pełny obraz otwierany po kliknięciu (opcjonalnie)', true)}
          <label>Rozmiar<select value={values.size} onChange={event => change('size', event.target.value)}>{IMAGE_SIZES.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label>Położenie<select value={values.position} onChange={event => change('position', event.target.value)}>{IMAGE_POSITIONS.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label>Tekst alternatywny (alt)<input value={values.alt} onChange={event => change('alt', event.target.value)} /></label>
          <label>Opis odnośnika do powiększenia (title)<input value={values.linkTitle} onChange={event => change('linkTitle', event.target.value)} /></label>
          <p>Podpis wpisz bezpośrednio pod ilustracją w edytorze. Możesz go pogrubiać, pochylać i dodawać odnośniki.</p>
          </>}
          {error && <p role="alert">{error}</p>}
          </Fields>
          <Flex justifyContent="space-between" gap={4} padding={4} shrink={0}>
            <Button type="button" variant="tertiary" onClick={close}>Anuluj</Button>
            <Button type="submit" disabled={request.gallery && !values.length && !request.values.length}>
              {request.gallery && !values.length && request.values.length ? 'Usuń galerię' : 'Zastosuj'}
            </Button>
          </Flex>
        </Form>
      </Content>
    </Modal.Root>
    {picker && <MediaLibrary allowedTypes={['images']} multiple={picker === 'gallery'} onClose={() => setPicker(null)} onSelectAssets={selectAssets} />}
  </>;
}
