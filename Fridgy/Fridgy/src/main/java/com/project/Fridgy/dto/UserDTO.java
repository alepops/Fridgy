package com.project.Fridgy.dto;

import com.project.Fridgy.model.Role;
import lombok.Data;

@Data
public class UserDTO {
    private Long id;
    private String name;
    private String email;
    private String password;
    private Role role;
}
