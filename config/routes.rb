Rails.application.routes.draw do
  root "chats#lobby"
  get "/chat/:room_code", to: "chats#index", as: :chat_room
  resources :messages, only: [:index, :create]
  get "up" => "rails/health#show", as: :rails_health_check
end
