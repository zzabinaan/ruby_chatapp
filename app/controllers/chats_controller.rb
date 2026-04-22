class ChatsController < ApplicationController
  def lobby
  end

  def index
    @room_code = params[:room_code].to_s.downcase.strip
    @messages = Message.in_room(@room_code).order(:created_at).last(50)
  end
end
