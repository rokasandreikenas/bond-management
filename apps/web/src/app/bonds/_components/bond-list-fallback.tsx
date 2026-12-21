'use client';

import BondFilters from './bond-filters';
import BondTable from './bond-table';
import SkeletonRows from './skeleton-rows';

const noop = () => {};

/** Shown while the client reads the URL; matches the loaded layout so nothing jumps. */
const BondListFallback = () => {
  return (
    <>
      <BondFilters
        name=""
        onNameChange={noop}
        status={[]}
        onStatusChange={noop}
      />
      <BondTable sort="issuedAt" order="desc" busy>
        <SkeletonRows count={10} />
      </BondTable>
    </>
  );
};

export default BondListFallback;
