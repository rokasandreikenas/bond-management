const NBSP = String.fromCharCode(0xa0);

// String work only: the value never becomes a JS number.
export const formatDecimal = (value: string) => {
  const [integer = '', fraction] = value.split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
};

export const formatDate = (iso: string) =>
  new Date(iso).toISOString().slice(0, 10);
