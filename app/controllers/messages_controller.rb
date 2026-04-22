class MessagesController < ApplicationController
  def index
    since_id = params[:since_id].to_i
    room_code = params[:room_code].to_s.downcase.strip
    messages = Message.in_room(room_code).where("id > ?", since_id).order(:created_at).limit(50)
    render json: messages.map { |m|
      { id: m.id, content: m.content, username: m.username, created_at: m.created_at.strftime("%H:%M") }
    }
  end

  def create
    @message = Message.new(
      content: params.dig(:message, :content),
      username: params.dig(:message, :username).presence || "Anonymous",
      room_code: params.dig(:message, :room_code).to_s.downcase.strip
    )

    if @message.save
      render json: {
        id: @message.id, content: @message.content,
        username: @message.username, created_at: @message.created_at.strftime("%H:%M")
      }, status: :created
    else
      render json: { errors: @message.errors.full_messages }, status: :unprocessable_entity
    end
  end
end
