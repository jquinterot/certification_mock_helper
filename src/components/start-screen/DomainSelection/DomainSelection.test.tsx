import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DomainSelection } from './DomainSelection';
import { awsDarkTheme } from '@/lib/theme';

describe('DomainSelection', () => {
  it('renders domain list when at domain step', () => {
    render(
      <DomainSelection
        selectedDomain=""
        sectionDomainStats={[
          { domain: 'Data Engineering', set1Count: 14, set2Count: 14, set3Count: 14 },
          { domain: 'Modeling', set1Count: 25, set2Count: 25, set3Count: 25 },
        ]}
        testSet={1}
        maxTestSets={4}
        onSetDomain={() => {}}
        onSetTestSet={() => {}}
        sectionStep="domain"
        setSectionStep={() => {}}
        theme={awsDarkTheme}
      />
    );
    expect(screen.getByText('Data Engineering')).toBeDefined();
    expect(screen.getByText('Modeling')).toBeDefined();
  });
});
