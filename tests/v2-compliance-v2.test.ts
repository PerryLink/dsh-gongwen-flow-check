import { describe, it, expect } from 'vitest';
import { runGongwenFlowCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-gongwen-flow-check v2 compliance', () => {
  it('blocks dispatch missing issuer sign-off and enforces offlineOnly', () => {
    const res = runGongwenFlowCheckV2(
      { docId: 'GW-1', text: 'Notice draft', fields: { hasIssuerSignoff: false } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.offlineOnlyEnforced).toBe(true);
    expect(res.passedDeterministicGate).toBe(false);
  });
});
