module.exports = {
  Resend: class Resend {
    constructor() {
      this.emails = {
        send: jest.fn().mockResolvedValue({ id: 'mock_email_id' }),
      };
    }
  },
};
