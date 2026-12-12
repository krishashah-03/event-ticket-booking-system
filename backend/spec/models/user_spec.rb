require 'rails_helper'

RSpec.describe User, type: :model do
  let(:valid_attributes) do
    { email_address: 'user@example.com', password: 'password123' }
  end

  describe 'validations' do
    it 'is invalid without an email_address' do
      user = User.new(valid_attributes.merge(email_address: nil))

      expect(user).not_to be_valid
      expect(user.errors[:email_address]).to include("can't be blank")
    end

    it 'is invalid when the email_address is already used by another user' do
      User.create!(valid_attributes)
      duplicate = User.new(valid_attributes)

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:email_address]).to include('has already been taken')
    end

    it 'is invalid without a password' do
      user = User.new(valid_attributes.merge(password: nil))

      expect(user).not_to be_valid
      expect(user.errors[:password]).to include("can't be blank")
    end
  end
end
