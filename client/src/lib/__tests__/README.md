# Unit Tests TODO

This project currently lacks a test infrastructure. The following tests should be implemented when test tooling is set up (e.g., Vitest, Jest):

## Critical: `parseCards` Function Tests

Location: `client/src/lib/insightParser.ts`

### Test Cases

#### 1. **Invalid JSON Handling**
```typescript
describe('parseCards - Invalid JSON', () => {
  it('should not crash on completely invalid JSON', () => {
    const result = parseCards('not json at all', mockSummary);
    expect(result).toHaveLength(5); // Should return fallback cards
  });

  it('should not crash on empty string', () => {
    const result = parseCards('', mockSummary);
    expect(result).toHaveLength(5);
  });

  it('should not crash on null/undefined as string', () => {
    const result = parseCards('null', mockSummary);
    expect(result).toHaveLength(5);
  });
});
```

#### 2. **Emoji Stripping**
```typescript
describe('parseCards - Emoji Handling', () => {
  it('should strip emojis from titles', () => {
    const input = JSON.stringify([{
      type: 'insight',
      title: '🎉 Great Job! 🎊',
      text: 'You are doing well',
      severity: 'success'
    }]);
    const result = parseCards(input, mockSummary);
    expect(result[0].title).toBe('Great Job!');
    expect(result[0].title).not.toMatch(/[🎉🎊]/);
  });

  it('should strip emojis from text', () => {
    const input = JSON.stringify([{
      type: 'insight',
      title: 'Budget Alert',
      text: '💰 Save money! 💸 Reduce spending!',
      severity: 'warning'
    }]);
    const result = parseCards(input, mockSummary);
    expect(result[0].text).not.toMatch(/[💰💸]/);
  });
});
```

#### 3. **Text Length Clamping**
```typescript
describe('parseCards - Text Clamping', () => {
  it('should clamp text to 150 characters', () => {
    const longText = 'a'.repeat(200);
    const input = JSON.stringify([{
      type: 'insight',
      title: 'Test',
      text: longText,
      severity: 'info'
    }]);
    const result = parseCards(input, mockSummary);
    expect(result[0].text.length).toBeLessThanOrEqual(150);
  });

  it('should clamp title to 50 characters', () => {
    const longTitle = 'a'.repeat(100);
    const input = JSON.stringify([{
      type: 'insight',
      title: longTitle,
      text: 'Short text',
      severity: 'info'
    }]);
    const result = parseCards(input, mockSummary);
    expect(result[0].title.length).toBeLessThanOrEqual(50);
  });
});
```

#### 4. **Markdown Code Block Extraction**
```typescript
describe('parseCards - Code Block Extraction', () => {
  it('should extract JSON from markdown code blocks', () => {
    const input = '```json\n[{"type":"insight","title":"Test","text":"Text","severity":"info"}]\n```';
    const result = parseCards(input, mockSummary);
    expect(result).toHaveLength(5);
    expect(result[0].title).toBe('Test');
  });

  it('should handle code blocks without json language tag', () => {
    const input = '```\n[{"type":"insight","title":"Test","text":"Text","severity":"info"}]\n```';
    const result = parseCards(input, mockSummary);
    expect(result).toHaveLength(5);
  });
});
```

#### 5. **Fallback Behavior**
```typescript
describe('parseCards - Fallback Cards', () => {
  it('should return fallback cards when extraction fails', () => {
    const result = parseCards('invalid', mockSummary);
    expect(result).toHaveLength(5);
    expect(result.every(card => card.title && card.text)).toBe(true);
  });

  it('should ensure at least 1 forecast card', () => {
    const result = parseCards('[]', mockSummary);
    const forecastCards = result.filter(c => c.type === 'forecast');
    expect(forecastCards.length).toBeGreaterThanOrEqual(1);
  });

  it('should ensure 1 subscription card if subscriptions exist', () => {
    const summaryWithSubs = { ...mockSummary, upcomingSubscriptions: [mockSubscription] };
    const result = parseCards('[]', summaryWithSubs);
    const subCards = result.filter(c => c.type === 'subscription');
    expect(subCards.length).toBeGreaterThanOrEqual(1);
  });
});
```

#### 6. **Security - No Personal Data Invention**
```typescript
describe('parseCards - Security Guardrails', () => {
  it('should not accept cards with suspicious personal fields', () => {
    // Parser should only use provided data, never invent personal details
    const input = JSON.stringify([{
      type: 'insight',
      title: 'User Profile',
      text: 'Based on your age and gender...',
      severity: 'info',
      personalData: { age: 25, name: 'John' } // Should be filtered out
    }]);
    const result = parseCards(input, mockSummary);
    expect(result[0]).not.toHaveProperty('personalData');
  });
});
```

## Setup Instructions

1. Install test framework:
   ```bash
   npm install -D vitest @vitest/ui
   ```

2. Add test script to `package.json`:
   ```json
   "scripts": {
     "test": "vitest",
     "test:ui": "vitest --ui"
   }
   ```

3. Create `vitest.config.ts`:
   ```typescript
   import { defineConfig } from 'vitest/config';
   import path from 'path';

   export default defineConfig({
     test: {
       globals: true,
       environment: 'jsdom',
     },
     resolve: {
       alias: {
         '@': path.resolve(__dirname, './client/src'),
       },
     },
   });
   ```

4. Create mock data file `mockData.ts` with sample `SummaryInput` objects

5. Run tests:
   ```bash
   npm test
   ```
