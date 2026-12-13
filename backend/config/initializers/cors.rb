# Allow the frontend to call the API from the browser.
# Set FRONTEND_ORIGIN (comma-separated for several) to change the allowed origin(s) when deploying.
Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins(*ENV.fetch("FRONTEND_ORIGIN", "http://localhost:5173").split(",").map(&:strip))

    resource "*",
      headers: :any,
      methods: %i[get post put patch delete options head]
  end
end
