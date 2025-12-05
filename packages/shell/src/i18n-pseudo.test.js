const { pseudoPostProcessor } = require('./i18n-pseudo');

describe('pseudoPostProcessor', () => {
  it('should accentify and pad a simple string', () => {
    const result = pseudoPostProcessor.process('Hello World', ['workbench:hello'], {}, {});
    expect(result).toMatch(/<<Ħëŀŀö Ŵöŗŀđ( ~){1,20}>>/);
  });

  it('should not transform empty string', () => {
    const result = pseudoPostProcessor.process('', ['workbench:empty'], {}, {});
    expect(result).toBe('');
  });

  it('should not transform if pseudo: false', () => {
    const result = pseudoPostProcessor.process('Hello World', ['workbench:hello'], { pseudo: false }, {});
    expect(result).toBe('Hello World');
  });

  it('should not transform if value equals key', () => {
    const result = pseudoPostProcessor.process('hello', ['workbench:hello'], {}, {});
    expect(result).toBe('hello');
  });

  it('should protect i18next placeholders', () => {
    const result = pseudoPostProcessor.process('Hello {{name}}!', ['workbench:greet'], {}, {});
    expect(result).toMatch(/<<Ħëŀŀö {{name}}!?( ~){1,20}>>/);
    expect(result).toContain('{{name}}');
  });

  it('should protect HTML-like tags', () => {
    const result = pseudoPostProcessor.process('Click <b>here</b>', ['workbench:click'], {}, {});
    expect(result).toMatch(/<<Çŀïçķ <b>ħëŗë<\/b>( ~){1,20}>>/);
    expect(result).toContain('<b>');
  });
});
