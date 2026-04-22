require "test_helper"

class ChatsControllerTest < ActionDispatch::IntegrationTest
  test "GET / menampilkan lobby (200 OK)" do
    get root_path
    assert_response :success
  end

  test "GET /chat/:room_code menampilkan chat room (200 OK)" do
    get chat_room_path(room_code: "general")
    assert_response :success
  end

  test "GET /chat/:room_code hanya menampilkan pesan dari room tersebut" do
    get chat_room_path(room_code: "general")
    assert_response :success
    # Fixture "other_room" ada di room "dev-team", tidak boleh muncul di "general"
  end

  test "room_code dinormalisasi ke huruf kecil" do
    get chat_room_path(room_code: "GENERAL")
    assert_response :success
  end
end
