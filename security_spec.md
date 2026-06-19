# Security Specification (TDD) for Gyeongsan Girls' High School Alumni Web

## 1. Data Invariants
1. A post (`/posts/{postId}`) cannot be created or updated if the signed-in user's `userId` does not match the post's `userId`.
2. A post's `author` and `gradYear` must match the registered user's profile metadata on creation.
3. Users cannot modify `userId` or `createdAt` fields on post updates (these are immutable).
4. All timestamps (`createdAt`) must match the server-side requests time (`request.time`).
5. Only verified signed-in users can write a post.
6. A user profile (`/users/{userId}`) can only be written by the authenticated owner whose UID matches `{userId}`.
7. Post `likes` and `views` are public updatable actions but restricted by strict keys.

## 2. The Dirty Dozen Payloads (Break Integrity/Security Rules)
1. **Anon Post Creation**: An anonymous, unauthenticated user trying to create a board post.
2. **Identity Spoofing**: Signed-in user 'Alice' trying to write a post with `userId: "Bob"`.
3. **Ghost Fields injection**: Writing a post containing a hidden `isSystemAdmin: true` field.
4. **Incorrect ID Variable Poisoning**: Injecting a 2KB string of junk characters as `{postId}`.
5. **PII Blanket Read**: Trying to list or read other users' full private user profiles without ownership.
6. **Immutable Timestamp Hijacking**: Editing an existing post and updating the `createdAt` timestamp.
7. **Invalid Enum Attack**: Creating a post with `category: "hacked_category"`.
8. **Malicious Negative Counter**: Upvoting a post but setting `likes: -100` instead of incrementing.
9. **Bypassing Type Check**: Setting the title of a post to a boolean: `title: true`.
10. **Spoofing Verification Status**: Signed-in user sending email verified as `false` when rule requires verified email.
11. **Orphaned Sibling Write**: Creating a comment for a non-existent post.
12. **Foreign User Account Takeover**: User "Alice" trying to write her name and gradYear to `/users/Bob`.

## 3. Test Cases Draft Representation (Conceptual Validation)
These payloads will result in strict `PERMISSION_DENIED` errors on the server, enforcing a Zero-Trust defense boundary.
