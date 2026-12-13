                  # Backend Security

## 1. JWT Token Version (Token Revocation)

- **Student:** Implemented.
	  - Each student has a `tokenVersion` field in the database.
	  - The token version is included in the JWT during login.
	  - Backend compares the JWT token version with the current database version during every authenticated request.
	  - During student logout, the database token version is incremented, invalidating previously issued student tokens.
	- **Admin:** Not implemented.
	- **Faculty:** Not implemented.
	
	*****[Currently no need to implement in Front End ]

## 2. HttpOnly JWT Cookie Authentication

- **Student:** Implemented.
- **Admin:** Implemented.
- **Faculty:** Implemented.
- JWT is stored in an HttpOnly cookie named `sms_token` instead of being returned to the frontend for storage in `localStorage`.
- JavaScript cannot directly read the HttpOnly authentication cookie.
- The browser automatically sends the cookie with eligible requests.
- Faculty login needs to be updated to use the same `CookieUtil` implementation.
 
 **Frontend implementation pending for "HttpOnly JWT Cookie" **

## 3. CSRF Protection

- **Student:** Backend configuration implemented.
- **Admin:** Backend configuration implemented.
- **Faculty:** Backend configuration implemented.
- CSRF protection is enabled globally in `SecurityConfig`.
- Backend uses `CookieCsrfTokenRepository` to generate and validate CSRF tokens.
- The CSRF cookie is readable by JavaScript so the React frontend can retrieve its value and send it through the `X-XSRF-TOKEN` request header.
- **Frontend implementation pending:** React must fetch the CSRF token and include it in POST, PUT, PATCH and DELETE requests, including login requests.


### Rate Limiting
- Add rate limiting to sensitive endpoints such as login to reduce brute-force and automated abuse.


## 4. Frontend Implementation Pending

The following work is required in React:

- Configure Axios with `withCredentials: true`.
- Remove JWT storage and retrieval from `localStorage`.
- Remove the `Authorization: Bearer` token mechanism for authentication.
- Read the `XSRF-TOKEN` cookie and send its value in the `X-XSRF-TOKEN` header.
- Fetch or refresh the CSRF token before login and after logout when required.
- Ensure logout and other authenticated requests use cookies and CSRF headers.

## 5. Independently Frontend works, no need Backend

### XSS (Cross-Site Scripting)
- HttpOnly cookies prevent JavaScript from directly reading the JWT, but they do not prevent XSS attacks.
- Frontend must validate and safely render user-provided content.
- Avoid unsafe HTML rendering and sanitize untrusted HTML when it is genuinely required.
- Use a Content Security Policy (CSP) as an additional defence.

### Safe UI rendering
  
###And add more security feature if you want
	
### Need this knowledge first	[Priyanshu, 08/12/26, 01:50am]
	--Your authentication has changed from JWT returned in the response body to JWT stored in an HTTPOnly cookie. 
	--The new XSRF-TOKEN cookie is a separate security token. It is not your login JWT.
	Item			Purpose													Where it goes
	XSRF-TOKEN		Protects POST/PUT/PATCH/DELETE requests against CSRF	Cookie
	X-XSRF-TOKEN	Sends the CSRF token back to Spring Security			Request header
	sms_token		Contains the actual JWT after successful login			HTTPOnly cookie

	The most important distinction:
	- XSRF-TOKEN does not authenticate you.
	- X-XSRF-TOKEN does not contain your JWT.
	- sms_token contains your actual JWT and is used for authentication.
	
	Previously, your application exposed the JWT in the response body. Now it stores it in a cookie, which is why you don't see the token as ordinary JSON anymore.

### Multiple teacher's login and then API's end-point checking	[Priyanshu, 09/12/26, 01:30am]
	Stage 1: Four separate teacher login requests
	Request				Method	Credentials				Expected
	Teacher 1 Login		POST	Teacher 1 credentials	JWT
	Teacher 2 Login		POST	Teacher 2 credentials	JWT
	Teacher 3 Login		POST	Teacher 3 credentials	JWT
	Teacher 4 Login		POST	Teacher 4 credentials	JWT

	Each login request should obtain that teacher's own sms_token.
	
	Stage 2: Four separate teacher student-view requests
	Request					Method	Authentication
	Teacher 1 Student View	GET		Teacher 1's sms_token
	Teacher 2 Student View	GET		Teacher 2's sms_token
	Teacher 3 Student View	GET		Teacher 3's sms_token
	Teacher 4 Student View	GET		Teacher 4's sms_token
	

				
	