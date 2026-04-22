require "test_helper"

class MessagesControllerTest < ActionDispatch::IntegrationTest
  test "POST /messages membuat pesan baru" do
    assert_difference("Message.count", 1) do
      post messages_path,
        params: { message: { content: "Halo!", username: "Tester", room_code: "general" } },
        as: :json
    end
    assert_response :created
  end

  test "POST /messages pakai username default kalau kosong" do
    post messages_path,
      params: { message: { content: "Halo!", username: "", room_code: "general" } },
      as: :json
    assert_response :created
    assert_equal "Anonymous", JSON.parse(response.body)["username"]
  end

  test "POST /messages gagal kalau content kosong" do
    assert_no_difference("Message.count") do
      post messages_path,
        params: { message: { content: "", username: "Tester", room_code: "general" } },
        as: :json
    end
    assert_response :unprocessable_entity
    assert JSON.parse(response.body)["errors"].any?
  end

  test "POST /messages menyimpan room_code dengan benar" do
    post messages_path,
      params: { message: { content: "Halo!", username: "Tester", room_code: "Dev-Team" } },
      as: :json
    assert_response :created
    assert_equal "dev-team", Message.last.room_code
  end

  test "GET /messages mengembalikan JSON array" do
    get messages_path, params: { room_code: "general" }, as: :json
    assert_response :success
    assert_kind_of Array, JSON.parse(response.body)
  end

  test "GET /messages hanya mengembalikan pesan dari room yang diminta" do
    get messages_path, params: { room_code: "general" }, as: :json
    data = JSON.parse(response.body)
    assert data.none? { |m| m["room_code"] == "dev-team" }
  end

  test "GET /messages?since_id= hanya mengembalikan pesan setelah ID tertentu" do
    old_msg = Message.create!(content: "Lama", username: "Alice", room_code: "general")
    new_msg = Message.create!(content: "Baru", username: "Bob", room_code: "general")

    get messages_path, params: { since_id: old_msg.id, room_code: "general" }, as: :json
    ids = JSON.parse(response.body).map { |m| m["id"] }

    assert_includes ids, new_msg.id
    assert_not_includes ids, old_msg.id
  end

  test "response JSON punya field yang benar" do
    post messages_path,
      params: { message: { content: "Test!", username: "Budi", room_code: "general" } },
      as: :json
    data = JSON.parse(response.body)
    assert data.key?("id")
    assert data.key?("content")
    assert data.key?("username")
    assert data.key?("created_at")
  end
end
