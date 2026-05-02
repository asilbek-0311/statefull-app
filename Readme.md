Part 2 — Stateful setup
Separate the databases — each app container gets its own dedicated PostgreSQL database 
First test with round robin again (you'll see the stateful problem — data written to one DB won't appear when routed to the other container)
Then switch NGINX to IP hash load balancing to achieve session persistence 
Test from different IPs — log in from another device on your home network (different IP) to confirm that IP hashing routes different clients to different containers 
