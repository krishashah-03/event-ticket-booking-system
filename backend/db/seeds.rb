# Seed data for local development. Safe to run more than once: records are looked up by
# email_address / event_code and only created when missing.
#
#   Admin:       admin@example.com / Admin@123
#   Normal user: user@example.com  / User@123

User.find_or_create_by!(email_address: "admin@example.com") do |user|
  user.password = "Admin@123"
  user.role = "admin"
end

User.find_or_create_by!(email_address: "user@example.com") do |user|
  user.password = "User@123"
  user.role = "user"
end

base_time = Time.current.beginning_of_day + 19.hours

events = [
  { event_code: "CON001", name: "Summer Rock Festival", category: "Concert", venue: "Riverside Arena", days: 10, price: 85, seats: 500 },
  { event_code: "CON002", name: "Jazz Under the Stars", category: "Concert", venue: "Skyline Amphitheatre", days: 24, price: 60, seats: 250 },
  { event_code: "CNF001", name: "Tech Leaders Summit", category: "Conference", venue: "City Convention Centre", days: 15, price: 150, seats: 300 },
  { event_code: "CNF002", name: "Developer Days", category: "Conference", venue: "Innovation Hub", days: 40, price: 120, seats: 200 },
  { event_code: "SPT001", name: "City Derby Football Match", category: "Sports", venue: "National Stadium", days: 7, price: 45, seats: 800 },
  { event_code: "SPT002", name: "Marathon Finish Line Pass", category: "Sports", venue: "Harbour Park", days: 33, price: 20, seats: 400 },
  { event_code: "THR001", name: "Hamlet", category: "Theatre", venue: "Royal Playhouse", days: 12, price: 70, seats: 180 },
  { event_code: "THR002", name: "The Musical Evening", category: "Theatre", venue: "Grand Opera House", days: 28, price: 95, seats: 220 },
  # Sold out: upcoming, but no seats left.
  { event_code: "CON003", name: "Sold-Out Pop Night", category: "Concert", venue: "Riverside Arena", days: 20, price: 110, seats: 0 },
  # Past event.
  { event_code: "CNF003", name: "Last Year's Startup Meetup", category: "Conference", venue: "Innovation Hub", days: -30, price: 25, seats: 40 }
]

events.each do |attrs|
  Event.find_or_create_by!(event_code: attrs[:event_code]) do |event|
    event.name = attrs[:name]
    event.category = attrs[:category]
    event.venue = attrs[:venue]
    event.event_date_time = base_time + attrs[:days].days
    event.ticket_price = attrs[:price]
    event.available_seats = attrs[:seats]
  end
end
