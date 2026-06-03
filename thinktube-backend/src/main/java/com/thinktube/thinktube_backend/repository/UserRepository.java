package com.thinktube.thinktube_backend.repository;

import com.thinktube.thinktube_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    User findByEmail(String email);
}
