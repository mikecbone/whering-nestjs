import { validate } from './app.config';

describe('validate', () => {
  it('defaults PORT to 3000 when unset', () => {
    expect(validate({}).PORT).toBe(3000);
  });

  it('coerces a valid PORT string to a number', () => {
    expect(validate({ PORT: '4001' }).PORT).toBe(4001);
  });

  it('passes other vars through untouched', () => {
    expect(validate({ NODE_ENV: 'test' }).NODE_ENV).toBe('test');
  });

  it.each(['abc', '-1', '70000', '3.5'])('throws on invalid PORT %s', (value) => {
    expect(() => validate({ PORT: value })).toThrow('Invalid environment');
  });
});
