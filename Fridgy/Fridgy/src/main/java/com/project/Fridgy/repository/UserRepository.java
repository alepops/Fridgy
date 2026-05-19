package com.project.Fridgy.repository;

import com.project.Fridgy.model.Recipe;
import com.project.Fridgy.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {

    // caut dupa mail pentru login
    Optional<User> findByName(String name);


    boolean existsByEmail(String email);

    Optional<User> findByEmail(String email);
}
